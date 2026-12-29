import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  Routes,
  Route,
  NavLink,
  Outlet,
  Navigate,
  useParams,
} from "react-router-dom";
const Auth = createContext();
const fields = {
  students: [
    "studentName",
    "rollNumber",
    "email",
    "department",
    "gender",
    "marks",
  ],
  courses: ["courseName"],
  marks: ["studentId", "courseId", "score"],
};
const labels = (k) => k.replace(/([A-Z])/g, " $1").toLowerCase();
const ids = { students: "studentId", courses: "courseId", marks: "markId" };
async function api(path, token, method = "GET", body) {
  const r = await fetch("/api/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!r.ok)
    throw Error(
      {
        401: "Sign in again or check your credentials.",
        403: "Your role cannot make this change.",
        409: "Email or roll number already used.",
      }[r.status] ||
        "Request failed (" + r.status + "). Check the data and server.",
    );
  return r.status === 204 ? null : r.json();
}
function Header() {
  const { user, logout } = useContext(Auth);
  return (
    <header>
      <strong>◩ Fieldwork</strong>
      <nav>
        {["Home", "Students", "Courses", "Marks", "About"].map((n) => (
          <NavLink key={n} to={n === "Home" ? "/" : "/" + n.toLowerCase()}>
            {n}
          </NavLink>
        ))}
      </nav>
      {user && <button onClick={logout}>Sign out · {user.role}</button>}
    </header>
  );
}
function Footer() {
  return <footer>Fieldwork / Student records</footer>;
}
function Protected() {
  const { user, setUser } = useContext(Auth),
    [error, set] = useState("");
  const password = useRef();
  if (user) return <Outlet />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let username = e.target.elements.role.value;
        try {
          setUser({
            ...(await api("students/login", null, "POST", {
              username,
              password: password.current.value,
            })),
            role: username,
          });
        } catch (err) {
          set(err.message);
          password.current.focus();
        }
      }}
    >
      <h1>Sign in</h1>
      <label>
        Role
        <select name="role">
          {["Admin", "Faculty", "Student"].map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <label>
        Password
        <input type="password" required ref={password} />
      </label>
      <button>Continue</button>
      <p role="alert">{error}</p>
    </form>
  );
}
function withLogger(Component) {
  return function Logged(props) {
    useEffect(
      () => console.log(Component.name, props.rows.length),
      [props.rows],
    );
    return <Component {...props} />;
  };
}
function StudentCard({ student: s, children }) {
  return (
    <article>
      <small>
        #{s.studentId} · {s.department}
      </small>
      <h3>{s.studentName}</h3>
      <b>{s.marks} / 100</b>
      <p>{s.email}</p>
      {children}
    </article>
  );
}
const StudentList = withLogger(function StudentList({ rows, actions }) {
  return (
    <section>
      {rows.map((s) => (
        <StudentCard key={s.studentId} student={s}>
          {actions && (
            <>
              <NavLink to={String(s.studentId)}>Profile</NavLink>
              {actions(s)}
            </>
          )}
        </StudentCard>
      ))}
    </section>
  );
});
const CourseList = withLogger(function CourseList({ rows, actions }) {
  return (
    <section>
      {rows.map((s) => (
        <article key={s.courseId}>
          Course #{s.courseId}
          <h3>{s.courseName}</h3>
          {actions(s)}
        </article>
      ))}
    </section>
  );
});
function RegistrationForm({ kind, initial, save, cancel }) {
  const [data, set] = useState(initial);
  const first = useRef();
  useEffect(() => first.current.focus(), []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(data);
      }}
    >
      <h2>{initial[ids[kind]] ? "Edit" : "Add"} record</h2>
      <section>
        {fields[kind].map((k, i) => {
          let score = ["score", "marks"].includes(k),
            id = k.endsWith("Id");
          return (
            <label key={k}>
              {labels(k)}
              <input
                ref={i === 0 ? first : null}
                required
                type={score || id ? "number" : k === "email" ? "email" : "text"}
                min={id ? 1 : 0}
                max={score ? 100 : undefined}
                pattern={k === "rollNumber" ? "[A-Za-z0-9\\-]+" : undefined}
                value={data[k] ?? ""}
                onChange={(e) => set({ ...data, [k]: e.target.value })}
              />
            </label>
          );
        })}
      </section>
      <button>Save</button>
      <button type="button" onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}
function Dashboard({ kind }) {
  const {
      user: { role, token },
    } = useContext(Auth),
    [rows, set] = useState([]),
    [query, search] = useState(""),
    [edit, open] = useState(null),
    [msg, show] = useState("");
  const id = ids[kind],
    write = role === "Admin" || (role === "Faculty" && kind !== "students");
  async function load(action) {
    show("Loading…");
    try {
      if (action) {
        await action();
        open(null);
      }
      let all = [],
        page = 0,
        batch;
      do {
        batch = await api(
          kind + (kind === "students" ? "?page=" + page++ : ""),
          token,
        );
        all.push(...batch);
      } while (kind === "students" && batch.length === 100);
      set(all);
      show("");
    } catch (e) {
      show(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [kind]);
  function actions(s) {
    return (
      write && (
        <div>
          <button onClick={() => open(s)}>Edit</button>
          <button
            onClick={() =>
              confirm("Delete record?") &&
              load(() => api(kind + "/" + s[id], token, "DELETE"))
            }
          >
            Delete
          </button>
        </div>
      )
    );
  }
  const list = rows.filter((s) =>
    Object.values(s).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <small>Academic records / {rows.length} total</small>
      <h1>{kind}</h1>
      <input
        placeholder={"Search " + kind}
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {write && <button onClick={() => open({})}>Add record</button>}
      <p role="status">{msg || (!list.length ? "No matching records" : "")}</p>
      {edit && (
        <RegistrationForm
          key={edit[id] || 0}
          kind={kind}
          initial={edit}
          cancel={() => open(null)}
          save={(s) =>
            load(() =>
              api(
                kind + (s[id] ? "/" + s[id] : ""),
                token,
                s[id] ? "PUT" : "POST",
                s,
              ),
            )
          }
        />
      )}
      {kind === "students" ? (
        <StudentList rows={list} actions={actions} />
      ) : kind === "courses" ? (
        <CourseList rows={list} actions={actions} />
      ) : (
        <section>
          {list.map((s) => (
            <article key={s.markId}>
              Student #{s.studentId} / Course #{s.courseId}
              <h3>{s.score} / 100</h3>
              {actions(s)}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
function StudentDetails() {
  const { id } = useParams(),
    { user } = useContext(Auth),
    [s, set] = useState(null);
  useEffect(() => {
    api("students/" + id, user.token)
      .then(set)
      .catch((e) => set(e.message));
  }, [id]);
  return s && typeof s === "object" ? (
    <StudentCard student={s}>
      {s.rollNumber} · {s.gender}
    </StudentCard>
  ) : (
    s || "Loading…"
  );
}
class Lifecycle extends React.Component {
  componentDidMount() {
    console.log("Mounted");
  }
  componentDidUpdate() {
    console.log("Updated");
  }
  componentWillUnmount() {
    console.log("Cleanup");
  }
  render() {
    return this.props.children;
  }
}
function Counter({ render }) {
  const [n, set] = useState(0);
  useEffect(() => {
    console.log(n);
    return () => console.log("Cleanup", n);
  }, [n]);
  return render(n, () => set(n + 1));
}
function Welcome() {
  const [raw, set] = useState("85, 76, 90");
  const nums = raw.split(",").map(Number),
    total = nums.reduce((a, b) => a + b, 0),
    avg = total / nums.length;
  return (
    <>
      <small>Practice workspace · sample data</small>
      <h1>Student directory</h1>
      <StudentList
        rows={["Asha Rao", "Dev Shah", "Mira Sen", "Noor Ali", "Isha Roy"].map(
          (studentName, i) => ({
            studentName,
            department: ["Design", "Computing", "Physics"][i % 3],
            marks: 91 - i * 3,
            studentId: i + 1,
          }),
        )}
      />
      <aside>
        <h2>Marks calculator</h2>
        <label>
          Scores separated by commas
          <input value={raw} onChange={(e) => set(e.target.value)} />
        </label>
        {raw.split(",").every((x) => x.trim() && +x >= 0 && +x <= 100)
          ? "Total " +
            total +
            " · Average " +
            avg.toFixed(2) +
            (avg >= 40 ? " · Pass" : " · Fail")
          : "Enter scores from 0 to 100"}
        <Counter
          render={(n, inc) => (
            <Lifecycle>
              <button onClick={inc}>Counter · {n}</button>
            </Lifecycle>
          )}
        />
      </aside>
    </>
  );
}
export default function App() {
  const [user, setUser] = useState(null);
  return (
    <Auth.Provider value={{ user, setUser, logout: () => setUser(null) }}>
      <Header />
      <main>
        <Routes>
          <Route index element={<Welcome />} />
          <Route
            path="about"
            element={
              <p>
                Fieldwork tracks student registrations, course offerings and
                assessment results. Home shows examples. Sign in under Students
                for live records.
              </p>
            }
          />
          <Route element={<Protected />}>
            {Object.keys(fields).map((kind) => (
              <Route
                key={kind}
                path={kind}
                element={<Dashboard key={kind} kind={kind} />}
              />
            ))}
            <Route path="students/:id" element={<StudentDetails />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </Auth.Provider>
  );
}
