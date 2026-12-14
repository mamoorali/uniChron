import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { timeSlots, sourceTimetables } from "./sourceTimetables.js";

class TimetableRepository
{
    constructor(databasePath = path.join(process.cwd(), "src", "data", "unichron.sqlite"))
    {
        this.database = new DatabaseSync(databasePath);
        this.createSchema();
        this.seedReferenceData();
    }

    createSchema()
    {
        this.database.exec(`
            CREATE TABLE IF NOT EXISTS timetables (
                section TEXT PRIMARY KEY,
                courses_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS meetings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                section TEXT NOT NULL,
                course TEXT NOT NULL,
                teacher TEXT NOT NULL,
                room TEXT NOT NULL,
                day TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                FOREIGN KEY(section) REFERENCES timetables(section) ON DELETE CASCADE
            );
            CREATE INDEX IF NOT EXISTS meetings_teacher_day ON meetings(teacher, day);
            CREATE INDEX IF NOT EXISTS meetings_room_day ON meetings(room, day);
            CREATE INDEX IF NOT EXISTS meetings_section_day ON meetings(section, day);
            CREATE TABLE IF NOT EXISTS timetable_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                section TEXT NOT NULL,
                snapshot_json TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS timetable_redo (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                section TEXT NOT NULL,
                snapshot_json TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);
    }

    seedReferenceData()
    {
        let row = this.database.prepare("SELECT COUNT(*) AS total FROM timetables").get();

        if (row.total !== 0)
        {
            return;
        }

        for (let i = 0; i < sourceTimetables.length; i++)
        {
            this.saveTimetable(sourceTimetables[i], false);
        }
    }

    mapRowsToTimetables(rows)
    {
        let grouped = new Map();

        for (let i = 0; i < rows.length; i++)
        {
            let row = rows[i];

            if (!grouped.has(row.section))
            {
                grouped.set(row.section, {
                    section: row.section,
                    courses: JSON.parse(row.courses_json),
                    meetings: []
                });
            }

            if (row.meeting_id !== null)
            {
                grouped.get(row.section).meetings.push({
                    id: row.meeting_id,
                    course: row.course,
                    teacher: row.teacher,
                    room: row.room,
                    day: row.day,
                    startTime: row.start_time,
                    endTime: row.end_time
                });
            }
        }

        return Array.from(grouped.values());
    }

    getAllTimetables()
    {
        let rows = this.database.prepare(`
            SELECT timetables.section, timetables.courses_json,
                meetings.id AS meeting_id, meetings.course, meetings.teacher,
                meetings.room, meetings.day, meetings.start_time, meetings.end_time
            FROM timetables
            LEFT JOIN meetings ON meetings.section = timetables.section
            ORDER BY timetables.section, meetings.day, meetings.start_time
        `).all();

        return this.mapRowsToTimetables(rows);
    }

    getTimetable(section)
    {
        let timetables = this.getAllTimetables();

        for (let i = 0; i < timetables.length; i++)
        {
            if (timetables[i].section === section)
            {
                return timetables[i];
            }
        }

        return null;
    }

    storeSnapshot(table, section, timetable)
    {
        this.database.prepare(`
            INSERT INTO ${table}(section, snapshot_json) VALUES (?, ?)
        `).run(section, timetable === null ? null : JSON.stringify(timetable));
    }

    saveTimetable(timetable, recordHistory = true)
    {
        this.database.exec("BEGIN");

        try
        {
            if (recordHistory)
            {
                this.storeSnapshot(
                    "timetable_history",
                    timetable.section,
                    this.getTimetable(timetable.section)
                );
                this.database.prepare("DELETE FROM timetable_redo WHERE section = ?")
                    .run(timetable.section);
            }

            this.database.prepare(`
                INSERT INTO timetables(section, courses_json, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(section) DO UPDATE SET
                    courses_json = excluded.courses_json,
                    updated_at = CURRENT_TIMESTAMP
            `).run(timetable.section, JSON.stringify(timetable.courses || []));

            this.database.prepare("DELETE FROM meetings WHERE section = ?")
                .run(timetable.section);

            let insertMeeting = this.database.prepare(`
                INSERT INTO meetings(section, course, teacher, room, day, start_time, end_time)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);

            for (let i = 0; i < timetable.meetings.length; i++)
            {
                let meeting = timetable.meetings[i];
                insertMeeting.run(
                    timetable.section,
                    meeting.course,
                    meeting.teacher,
                    meeting.room,
                    meeting.day,
                    meeting.startTime,
                    meeting.endTime
                );
            }

            this.database.exec("COMMIT");
        }
        catch (error)
        {
            this.database.exec("ROLLBACK");
            throw error;
        }

        return this.getTimetable(timetable.section);
    }

    deleteTimetable(section, recordHistory = true)
    {
        let timetable = this.getTimetable(section);

        if (timetable === null)
        {
            return false;
        }

        this.database.exec("BEGIN");

        try
        {
            if (recordHistory)
            {
                this.storeSnapshot("timetable_history", section, timetable);
                this.database.prepare("DELETE FROM timetable_redo WHERE section = ?")
                    .run(section);
            }

            this.database.prepare("DELETE FROM meetings WHERE section = ?").run(section);
            this.database.prepare("DELETE FROM timetables WHERE section = ?").run(section);
            this.database.exec("COMMIT");
        }
        catch (error)
        {
            this.database.exec("ROLLBACK");
            throw error;
        }

        return true;
    }

    getLatestSnapshot(table, section)
    {
        return this.database.prepare(`
            SELECT id, snapshot_json FROM ${table}
            WHERE section = ? ORDER BY id DESC LIMIT 1
        `).get(section);
    }

    restoreSnapshot(snapshot, section)
    {
        if (snapshot === null)
        {
            this.deleteTimetable(section, false);
            return null;
        }

        return this.saveTimetable(snapshot, false);
    }

    undo(section)
    {
        let history = this.getLatestSnapshot("timetable_history", section);

        if (history === undefined)
        {
            return { success: false, message: "Nothing to undo for this section." };
        }

        let current = this.getTimetable(section);
        let snapshot = history.snapshot_json === null ? null : JSON.parse(history.snapshot_json);
        this.database.exec("BEGIN");

        try
        {
            this.storeSnapshot("timetable_redo", section, current);
            this.database.prepare("DELETE FROM timetable_history WHERE id = ?").run(history.id);
            this.database.exec("COMMIT");
        }
        catch (error)
        {
            this.database.exec("ROLLBACK");
            throw error;
        }

        return { success: true, timetable: this.restoreSnapshot(snapshot, section) };
    }

    redo(section)
    {
        let redo = this.getLatestSnapshot("timetable_redo", section);

        if (redo === undefined)
        {
            return { success: false, message: "Nothing to redo for this section." };
        }

        let current = this.getTimetable(section);
        let snapshot = redo.snapshot_json === null ? null : JSON.parse(redo.snapshot_json);
        this.database.exec("BEGIN");

        try
        {
            this.storeSnapshot("timetable_history", section, current);
            this.database.prepare("DELETE FROM timetable_redo WHERE id = ?").run(redo.id);
            this.database.exec("COMMIT");
        }
        catch (error)
        {
            this.database.exec("ROLLBACK");
            throw error;
        }

        return { success: true, timetable: this.restoreSnapshot(snapshot, section) };
    }

    getTeacherTimetable(teacher)
    {
        let timetables = this.getAllTimetables();
        let meetings = [];

        for (let i = 0; i < timetables.length; i++)
        {
            for (let j = 0; j < timetables[i].meetings.length; j++)
            {
                let meeting = timetables[i].meetings[j];

                if (meeting.teacher.toLowerCase() === teacher.toLowerCase())
                {
                    meetings.push({ ...meeting, section: timetables[i].section });
                }
            }
        }

        return meetings;
    }

    getRoomTimetable(room)
    {
        let timetables = this.getAllTimetables();
        let meetings = [];

        for (let i = 0; i < timetables.length; i++)
        {
            for (let j = 0; j < timetables[i].meetings.length; j++)
            {
                let meeting = timetables[i].meetings[j];

                if (meeting.room.toLowerCase() === room.toLowerCase())
                {
                    meetings.push({ ...meeting, section: timetables[i].section });
                }
            }
        }

        return meetings;
    }

    getLookupValues(field)
    {
        let allowedFields = ["teacher", "room"];

        if (allowedFields.indexOf(field) === -1)
        {
            return [];
        }

        let rows = this.database.prepare(`
            SELECT DISTINCT ${field} AS value FROM meetings ORDER BY ${field}
        `).all();

        return rows.map(function(row) { return row.value; });
    }

    getTimeSlots()
    {
        return timeSlots;
    }
}

export default TimetableRepository;
