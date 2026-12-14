import express from "express";
import SchedulingEngine from "./dataStructures/SchedulingEngine.js";
import TimetableValidator from "./dataStructures/TimetableValidator.js";
import TimetableRepository from "./data/TimetableRepository.js";
import TimetableSchedulingService from "./services/TimetableSchedulingService.js";
import ManualTimetableService from "./services/ManualTimetableService.js";

const app = express();
const port = process.env.PORT || 5000;
const repository = new TimetableRepository();
const schedulingService = new TimetableSchedulingService(
    repository.getTimeSlots()
);
const manualTimetableService = new ManualTimetableService(
    repository.getTimeSlots()
);

app.use(express.json());

app.get("/api/health", function(request, response)
{
    response.json({
        message: "UniChron backend is running."
    });
});

app.get("/api/timetables", function(request, response)
{
    response.json({
        timeSlots: repository.getTimeSlots(),
        timetables: repository.getAllTimetables(),
        unknowns: []
    });
});

app.get("/api/timetables/validation", function(request, response)
{
    let validator = new TimetableValidator(repository.getTimeSlots());
    let conflicts = validator.validate(repository.getAllTimetables());

    response.json({
        conflictCount: conflicts.length,
        conflicts: conflicts,
        note: "Conflicts are checked across every saved section timetable."
    });
});

app.get("/api/timetables/:section", function(request, response)
{
    let timetable = repository.getTimetable(request.params.section);

    if (timetable === null)
    {
        response.status(404).json({ message: "Section timetable was not found." });
        return;
    }

    response.json(timetable);
});

function generateSectionTimetable(request, response, persist)
{
    let result = schedulingService.buildSchedule(
        request.body.section,
        request.body.courses,
        repository.getAllTimetables()
    );

    if (!result.success)
    {
        response.status(422).json(result);
        return;
    }

    if (persist)
    {
        let saved = repository.saveTimetable(result.timetable);
        response.status(201).json({ ...result, timetable: saved });
        return;
    }

    response.json(result);
}

app.post("/api/timetables/generate", function(request, response)
{
    generateSectionTimetable(request, response, false);
});

app.post("/api/timetables", function(request, response)
{
    generateSectionTimetable(request, response, true);
});

app.put("/api/timetables/:section/meetings/:meetingId", function(request, response)
{
    let result = manualTimetableService.updateMeeting(
        request.params.section,
        request.params.meetingId,
        request.body,
        repository.getAllTimetables()
    );

    if (!result.success)
    {
        response.status(result.status).json(result);
        return;
    }

    response.json({
        success: true,
        timetable: repository.saveTimetable(result.timetable),
        message: "Meeting updated after global validation."
    });
});

app.delete("/api/timetables/:section", function(request, response)
{
    if (!repository.deleteTimetable(request.params.section))
    {
        response.status(404).json({ success: false, message: "Section timetable was not found." });
        return;
    }

    response.json({ success: true, message: "Timetable deleted. Use undo to restore it." });
});

app.post("/api/timetables/:section/undo", function(request, response)
{
    let result = repository.undo(request.params.section);
    response.status(result.success ? 200 : 409).json(result);
});

app.post("/api/timetables/:section/redo", function(request, response)
{
    let result = repository.redo(request.params.section);
    response.status(result.success ? 200 : 409).json(result);
});

app.get("/api/teachers", function(request, response)
{
    response.json({ teachers: repository.getLookupValues("teacher") });
});

app.get("/api/teachers/:teacher/timetable", function(request, response)
{
    response.json({
        teacher: request.params.teacher,
        meetings: repository.getTeacherTimetable(request.params.teacher)
    });
});

app.get("/api/rooms", function(request, response)
{
    response.json({ rooms: repository.getLookupValues("room") });
});

app.get("/api/rooms/:room/timetable", function(request, response)
{
    response.json({
        room: request.params.room,
        meetings: repository.getRoomTimetable(request.params.room)
    });
});

app.post("/api/schedule", function(request, response)
{
    let courses = request.body.courses;
    let days = request.body.days;
    let slotsPerDay = request.body.slotsPerDay;
    let teacherCommitments = request.body.teacherCommitments;

    if (!Array.isArray(courses) || !Array.isArray(days) ||
        !Number.isInteger(slotsPerDay) || slotsPerDay < 1 ||
        !Array.isArray(teacherCommitments))
    {
        response.status(400).json({
            success: false,
            message:
                "Provide courses, days, slotsPerDay, and teacherCommitments " +
                "in the request body."
        });

        return;
    }

    try
    {
        let schedulingEngine = new SchedulingEngine(days, slotsPerDay);
        let schedule = schedulingEngine.buildSchedule(
            courses,
            teacherCommitments
        );

        if (schedule.success)
        {
            response.json({
                success: true,
                method: schedule.method,
                assignments: schedule.assignments,
                timetableMessage: schedule.timetableMessage
            });
        }
        else
        {
            response.status(422).json(schedule);
        }
    }
    catch (error)
    {
        response.status(400).json({
            success: false,
            message: error.message
        });
    }
});

app.listen(port, function()
{
    console.log(`UniChron backend is running on port ${port}`);
});
