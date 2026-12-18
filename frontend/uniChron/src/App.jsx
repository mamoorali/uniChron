import { useEffect, useState } from "react";
import "./App.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function createCourse() {
  return {
    course: "",
    teacher: "",
    room: "",
    creditHours: 3,
    distribution: {
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
    },
  };
}

function App() {
  const [timetables, setTimetables] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [section, setSection] = useState("");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [viewMode, setViewMode] = useState("day");
  const [screen, setScreen] = useState("sections");
  const [validation, setValidation] = useState(null);
  const [message, setMessage] = useState("Loading timetable data...");
  const [newSection, setNewSection] = useState("");
  const [courses, setCourses] = useState([createCourse()]);
  const [teachers, setTeachers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [derivedMeetings, setDerivedMeetings] = useState([]);

  async function loadTimetables() {
    try {
      const data = await (await fetch("/api/timetables")).json();
      setTimetables(data.timetables);
      setTimeSlots(data.timeSlots);
      if (data.timetables.length > 0 && !section) {
        setSection(data.timetables[0].section);
      }
      setMessage("Saved section timetables are loaded.");
    } catch {
      setMessage("Could not reach the backend. Start it on port 5000.");
    }
  }

  async function loadValidation() {
    try {
      setValidation(await (await fetch("/api/timetables/validation")).json());
    } catch {
      setValidation(null);
    }
  }

  async function loadLookups() {
    try {
      const [teacherData, roomData] = await Promise.all([
        fetch("/api/teachers").then(function (response) {
          return response.json();
        }),
        fetch("/api/rooms").then(function (response) {
          return response.json();
        }),
      ]);
      setTeachers(teacherData.teachers);
      setRooms(roomData.rooms);
    } catch {
      /* The timetable viewer remains usable without suggestions. */
    }
  }

  // Initial API loading intentionally initializes component state after data arrives.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(function () {
    loadTimetables();
    loadValidation();
    loadLookups();
  }, []);

  function getSelectedTimetable() {
    return (
      timetables.find(function (item) {
        return item.section === section;
      }) || null
    );
  }

  function getMeetingForSlot(day, slot) {
    const timetable = getSelectedTimetable();
    const slotIndex = timeSlots.findIndex(function (timeSlot) {
      return timeSlot.startTime === slot.startTime;
    });

    if (!timetable || slotIndex === -1) {
      return null;
    }

    return (
      timetable.meetings.find(function (meeting) {
        const meetingStart = timeSlots.findIndex(function (timeSlot) {
          return timeSlot.startTime === meeting.startTime;
        });
        const meetingEnd = timeSlots.findIndex(function (timeSlot) {
          return timeSlot.endTime === meeting.endTime;
        });

        return (
          meeting.day === day &&
          meetingStart !== -1 &&
          meetingEnd !== -1 &&
          slotIndex >= meetingStart &&
          slotIndex <= meetingEnd
        );
      }) || null
    );
  }

  function updateCourse(index, field, value) {
    setCourses(function (current) {
      const updated = current.slice();
      updated[index] = {
        ...updated[index],
        [field]: field === "creditHours" ? Number(value) : value,
      };
      return updated;
    });
  }

  function updateDistribution(index, day, value) {
    setCourses(function (current) {
      const updated = current.slice();
      updated[index] = {
        ...updated[index],
        distribution: {
          ...updated[index].distribution,
          [day]: Number(value),
        },
      };
      return updated;
    });
  }

  async function createTimetable(event) {
    event.preventDefault();
    setMessage("Generating a globally valid timetable...");
    try {
      const response = await fetch("/api/timetables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: newSection, courses: courses }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "The timetable could not be generated.");
        return;
      }
      setSection(data.timetable.section);
      setScreen("sections");
      setCourses([createCourse()]);
      setNewSection("");
      setMessage(`Saved ${data.timetable.section}. ${data.method}.`);
      await loadTimetables();
      await loadValidation();
      await loadLookups();
    } catch {
      setMessage("Could not save the timetable.");
    }
  }

  async function loadDerived(kind, value) {
    if (!value) return;
    try {
      const data = await (
        await fetch(`/api/${kind}/${encodeURIComponent(value)}/timetable`)
      ).json();
      setDerivedMeetings(data.meetings || []);
    } catch {
      setDerivedMeetings([]);
      setMessage("Could not load the timetable.");
    }
  }

  async function deleteSelectedTimetable() {
    if (!section) return;

    const confirmed = window.confirm(
      `Delete the entire ${section} timetable? This can be undone from the backend history, but it will be removed from this view now.`,
    );
    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/timetables/${encodeURIComponent(section)}`,
        { method: "DELETE" },
      );
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not delete the timetable.");
        return;
      }

      const updatedData = await (await fetch("/api/timetables")).json();
      setTimetables(updatedData.timetables);
      setTimeSlots(updatedData.timeSlots);
      setSection(
        updatedData.timetables.length > 0
          ? updatedData.timetables[0].section
          : "",
      );
      setMessage(`${section} timetable deleted.`);
      await loadValidation();
      await loadLookups();
    } catch {
      setMessage("Could not delete the timetable.");
    }
  }

  function renderMeeting(meeting) {
    return (
      <div className="meeting">
        <strong>{meeting.course}</strong>
        <span>{meeting.teacher}</span>
        <span>{meeting.room}</span>
      </div>
    );
  }

  function renderSectionViewer() {
    return (
      <>
        <section className="controls" aria-label="Timetable controls">
          <label>
            Section
            <select
              value={section}
              onChange={function (event) {
                setSection(event.target.value);
              }}
            >
              {timetables.map(function (item) {
                return (
                  <option key={item.section} value={item.section}>
                    {item.section}
                  </option>
                );
              })}
            </select>
          </label>
          <div className="day-buttons" aria-label="Timetable selection">
            <button
              className={viewMode === "week" ? "day active" : "day"}
              type="button"
              onClick={function () {
                setViewMode("week");
              }}
            >
              Weekly
            </button>
            {days.map(function (day) {
              return (
                <button
                  className={
                    viewMode === "day" && selectedDay === day
                      ? "day active"
                      : "day"
                  }
                  key={day}
                  type="button"
                  onClick={function () {
                    setSelectedDay(day);
                    setViewMode("day");
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </section>
        <section className="timetable-card">
          <div className="card-heading">
            <div>
              <p className="eyebrow">Selected timetable</p>
              <h2>{section || "No section loaded"}</h2>
            </div>
            <div className="card-actions">
              <span>{viewMode === "week" ? "Weekly" : selectedDay}</span>
              <button
                className="delete-button"
                type="button"
                onClick={deleteSelectedTimetable}
                aria-label={`Delete ${section} timetable`}
                title="Delete timetable"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M10 11v6m4-6v6M9 7l1-2h4l1 2m-9 0 1 13h10l1-13" />
                </svg>
              </button>
            </div>
          </div>
          {viewMode === "day" ? (
            <div className="timeline">
              {timeSlots.map(function (slot) {
                const meeting = getMeetingForSlot(selectedDay, slot);
                return (
                  <article className="slot" key={slot.startTime}>
                    <time>
                      {slot.startTime} – {slot.endTime}
                    </time>
                    {meeting ? renderMeeting(meeting) : <p>Free</p>}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="weekly-timetable">
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    {timeSlots.map(function (slot) {
                      return (
                        <th key={slot.startTime}>
                          {slot.startTime} – {slot.endTime}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {days.map(function (day) {
                    return (
                      <tr key={day}>
                        <td className="time-column">{day}</td>
                        {timeSlots.map(function (slot) {
                          const meeting = getMeetingForSlot(day, slot);
                          return (
                            <td key={slot.startTime}>
                              {meeting ? (
                                renderMeeting(meeting)
                              ) : (
                                <p className="free-slot">Free</p>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  }

  function renderCreateForm() {
    return (
      <section className="timetable-card create-card">
        <div className="card-heading">
          <div>
            <p className="eyebrow">Create timetable</p>
            <h2>Course requirements</h2>
          </div>
        </div>
        <form onSubmit={createTimetable}>
          <label>
            Section name
            <input
              required
              list="sections"
              value={newSection}
              onChange={function (event) {
                setNewSection(event.target.value);
              }}
              placeholder="e.g. BSSE-3A"
            />
            <datalist id="sections">
              {timetables.map(function (item) {
                return <option key={item.section} value={item.section} />;
              })}
            </datalist>
          </label>
          {courses.map(function (course, index) {
            return (
              <fieldset className="course-form" key={index}>
                <legend>Course {index + 1}</legend>
                <div className="course-fields">
                  <label>
                    Course
                    <input
                      required
                      value={course.course}
                      onChange={function (event) {
                        updateCourse(index, "course", event.target.value);
                      }}
                    />
                  </label>
                  <label>
                    Teacher
                    <input
                      required
                      value={course.teacher}
                      onChange={function (event) {
                        updateCourse(index, "teacher", event.target.value);
                      }}
                    />
                  </label>
                  <label>
                    Room
                    <input
                      required
                      value={course.room}
                      onChange={function (event) {
                        updateCourse(index, "room", event.target.value);
                      }}
                    />
                  </label>
                  <label>
                    Credit hours
                    <input
                      required
                      min="1"
                      max="9"
                      type="number"
                      value={course.creditHours}
                      onChange={function (event) {
                        updateCourse(index, "creditHours", event.target.value);
                      }}
                    />
                  </label>
                </div>
                <div className="distribution">
                  <span>Requested hours by day</span>
                  {days.map(function (day) {
                    return (
                      <label key={day}>
                        {day.slice(0, 3)}
                        <input
                          min="0"
                          max="9"
                          type="number"
                          value={course.distribution[day]}
                          onChange={function (event) {
                            updateDistribution(index, day, event.target.value);
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
                {courses.length > 1 && (
                  <button
                    className="secondary"
                    type="button"
                    onClick={function () {
                      setCourses(
                        courses.filter(function (_, itemIndex) {
                          return itemIndex !== index;
                        }),
                      );
                    }}
                  >
                    Remove course
                  </button>
                )}
              </fieldset>
            );
          })}
          <div className="form-actions">
            <button
              className="secondary"
              type="button"
              onClick={function () {
                setCourses(courses.concat([createCourse()]));
              }}
            >
              Add course
            </button>
            <button type="submit">Generate and save</button>
          </div>
        </form>
      </section>
    );
  }

  function renderDerived(kind, values, selectedValue, setSelectedValue) {
    const title = kind === "teachers" ? "Teacher timetable" : "Room timetable";
    return (
      <section className="timetable-card">
        <div className="card-heading">
          <div>
            <p className="eyebrow">Derived from saved sections</p>
            <h2>{title}</h2>
          </div>
        </div>
        <div className="derived-controls">
          <label>
            {kind === "teachers" ? "Teacher" : "Room"}
            <select
              value={selectedValue}
              onChange={function (event) {
                setSelectedValue(event.target.value);
                loadDerived(kind, event.target.value);
              }}
            >
              <option value="">Select one</option>
              {values.map(function (value) {
                return (
                  <option key={value} value={value}>
                    {value}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
        {selectedValue && (
          <div className="derived-list">
            {derivedMeetings.length ? (
              derivedMeetings.map(function (meeting) {
                return (
                  <article key={meeting.id}>
                    <strong>
                      {meeting.day} · {meeting.startTime}–{meeting.endTime}
                    </strong>
                    <span>{meeting.course}</span>
                    <span>
                      {kind === "teachers" ? meeting.room : meeting.teacher} ·{" "}
                      {meeting.section}
                    </span>
                  </article>
                );
              })
            ) : (
              <p className="empty">No saved classes found.</p>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <h1>UniChron</h1>
      </header>
      <p className="status" role="status">
        {message}
      </p>
      <nav className="main-nav" aria-label="Main navigation">
        <button
          className={screen === "sections" ? "active" : ""}
          onClick={function () {
            setScreen("sections");
          }}
        >
          Section timetables
        </button>
        <button
          className={screen === "create" ? "active" : ""}
          onClick={function () {
            setScreen("create");
          }}
        >
          Create timetable
        </button>
        <button
          className={screen === "teacher" ? "active" : ""}
          onClick={function () {
            setScreen("teacher");
            setDerivedMeetings([]);
          }}
        >
          Teacher timetable
        </button>
        <button
          className={screen === "room" ? "active" : ""}
          onClick={function () {
            setScreen("room");
            setDerivedMeetings([]);
          }}
        >
          Room timetable
        </button>
      </nav>
      {screen === "sections" && renderSectionViewer()}
      {screen === "create" && renderCreateForm()}
      {screen === "teacher" &&
        renderDerived(
          "teachers",
          teachers,
          selectedTeacher,
          setSelectedTeacher,
        )}
      {screen === "room" &&
        renderDerived("rooms", rooms, selectedRoom, setSelectedRoom)}
      <section className="validation-card">
        <div className="card-heading">
          <div>
            <p className="eyebrow">Global validation</p>
            <h2>Saved timetable conflicts</h2>
          </div>
          <span>{validation ? validation.conflictCount : "—"}</span>
        </div>
        {validation && validation.conflictCount > 0 ? (
          <>
            <p className="note">{validation.note}</p>
            <div className="conflict-list">
              {validation.conflicts.map(function (conflict, index) {
                return (
                  <article key={`${conflict.type}-${index}`}>
                    <strong>{conflict.type}</strong>
                    <p>
                      {conflict.first.section} · {conflict.first.course} and{" "}
                      {conflict.second.section} · {conflict.second.course}
                    </p>
                    <span>
                      {conflict.first.day}, {conflict.first.startTime}–
                      {conflict.first.endTime}
                    </span>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <p className="empty">No conflicts were found in saved schedules.</p>
        )}
      </section>
    </main>
  );
}

export default App;
