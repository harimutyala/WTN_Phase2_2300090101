import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  ViewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideAnimations } from "@angular/platform-browser/animations";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import {
  Router,
  RouterLink,
  RouterOutlet,
  ActivatedRoute,
  provideRouter,
} from "@angular/router";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from "@angular/forms";
import { StudentService, Student, token } from "./app/service";
import { MatTableModule, MatTableDataSource } from "@angular/material/table";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatButtonModule } from "@angular/material/button";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
@Component({
  selector: "app-header",
  imports: [MatToolbarModule, RouterLink, MatButtonModule],
  template: `<mat-toolbar
    >Fieldwork <a mat-button routerLink="/home">Home</a
    ><a mat-button routerLink="/students">Students</a
    ><a mat-button routerLink="/add-student">Register</a></mat-toolbar
  >`,
})
class HeaderComponent {}
@Component({
  selector: "app-footer",
  template: "<footer>Registrar · Fieldwork</footer>",
})
class FooterComponent {}
@Component({
  imports: [FormsModule, MatButtonModule],
  template: `<h1>Registrar sign in</h1>
    <form (ngSubmit)="login()">
      <select name="role" [(ngModel)]="role">
        <option>Admin</option>
        <option>Faculty</option>
        <option>Student</option>
      </select>
      <input
        type="password"
        name="password"
        required
        placeholder="Password"
        [(ngModel)]="password"
      /><button mat-flat-button>Sign in</button>
    </form>
    {{ message }}`,
})
class HomeComponent {
  role = "Admin";
  password = "";
  message = "";
  api = inject(StudentService);
  router = inject(Router);
  login() {
    this.api.authorize("");
    this.api.login(this.role, this.password).subscribe({
      next: (r) => {
        this.api.authorize(r.token);
        this.router.navigateByUrl("/students");
      },
      error: () =>
        (this.message = "Check your credentials and API connection."),
    });
  }
}
@Component({
  selector: "student-card",
  imports: [CommonModule],
  template: `<article
    [ngClass]="{ selected: active }"
    (click)="selected.emit(student)"
  >
    <b>{{ student.studentName | uppercase }}</b>
    <p>{{ student.email | lowercase }}</p>
    <span [ngStyle]="{ color: student.marks >= 40 ? 'green' : 'brown' }">{{
      student.marks | number: "1.1-1"
    }}</span>
    @switch (student.marks >= 40) {
      @case (true) {
        Pass
      }
      @default {
        Fail
      }
    }
  </article>`,
})
class ChildComponent {
  @Input() student!: Student;
  @Input() active = false;
  @Output() selected = new EventEmitter<Student>();
  ngOnChanges() {
    console.log("OnChanges", this.student.studentId);
  }
  ngOnInit() {
    console.log("OnInit", this.student.studentId);
  }
  ngDoCheck() {
    console.log("DoCheck", this.student.studentId);
  }
  ngAfterContentInit() {
    console.log("AfterContentInit", this.student.studentId);
  }
  ngAfterContentChecked() {
    console.log("AfterContentChecked", this.student.studentId);
  }
  ngAfterViewInit() {
    console.log("AfterViewInit", this.student.studentId);
  }
  ngAfterViewChecked() {
    console.log("AfterViewChecked", this.student.studentId);
  }
  ngOnDestroy() {
    console.log("OnDestroy", this.student.studentId);
  }
}
@Component({
  selector: "student-cards",
  imports: [ChildComponent],
  template: ` @for (row of rows; track row.studentId) {
      <student-card
        [student]="row"
        [active]="current === row"
        (selected)="current = $event"
      />
    }
    @if (current) {
      <p>Selected {{ current.studentName }} · {{ current.department }}</p>
    }`,
})
class ParentComponent {
  @Input() rows: Student[] = [];
  current?: Student;
}
@Component({
  imports: [MatDialogModule, MatButtonModule],
  template: `<h2 mat-dialog-title>Delete this student?</h2>
    <mat-dialog-actions
      ><button mat-button mat-dialog-close>Cancel</button
      ><button mat-button [mat-dialog-close]="true">
        Delete
      </button></mat-dialog-actions
    >`,
})
class Confirm {}
@Component({
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ParentComponent,
    MatPaginatorModule,
    MatTableModule,
    MatSortModule,
    MatButtonModule,
  ],
  template: ` <h1>Student dashboard</h1>
    {{ today | date }} · Example fee {{ fee | currency: "INR" }}
    <p>{{ message }}</p>
    <label
      >Department
      <input
        [(ngModel)]="filter"
        (ngModelChange)="table.filter = $event; table.paginator?.firstPage()"
    /></label>
    <table mat-table [dataSource]="table" matSort>
      @for (col of columns; track col) {
        <ng-container [matColumnDef]="col"
          ><th mat-header-cell *matHeaderCellDef mat-sort-header>{{ col }}</th>
          <td mat-cell *matCellDef="let s">
            @if (col === "actions") {
              <a [routerLink]="['/students', s.studentId]">Profile</a
              ><button mat-button (click)="remove(s.studentId)">Delete</button>
            } @else {
              {{ s[col] }}
            }
          </td></ng-container
        >
      }
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let row; columns: columns"></tr>
    </table>
    <mat-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 20]" />
    <student-cards [rows]="table.filteredData" />`,
})
class StudentComponent {
  api = inject(StudentService);
  dialog = inject(MatDialog);
  today = new Date();
  fee = 1200;
  filter = "";
  message = "";
  columns = ["studentId", "studentName", "department", "marks", "actions"];
  table = new MatTableDataSource<Student>([]);
  @ViewChild(MatPaginator) pager!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  ngAfterViewInit() {
    this.table.paginator = this.pager;
    this.table.sort = this.sort;
  }
  ngOnInit() {
    this.table.filterPredicate = (s, f) =>
      s.department.toLowerCase().includes(f.trim().toLowerCase());
    this.load();
  }
  sub?: import("rxjs").Subscription;
  load() {
    this.message = "Loading…";
    this.sub = this.api.getStudents().subscribe({
      next: (r) => {
        this.table.data = r;
        this.message = r.length ? "" : "No records";
      },
      error: () => (this.message = "Sign in and check the API."),
    });
  }
  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
  remove(id: number) {
    this.dialog
      .open(Confirm)
      .afterClosed()
      .subscribe((ok) => {
        if (ok)
          this.api
            .deleteStudent(id)
            .subscribe({
              next: () => this.load(),
              error: () =>
                (this.message = "Delete failed. Admin access required."),
            });
      });
  }
}
@Component({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
  ],
  template: ` <h1>{{ id ? "Student profile #" + id : "Registration" }}</h1>
    <p>{{ message }}</p>
    <button mat-button (click)="toggle()">Switch form type</button>
    @if (reactive) {
      <form [formGroup]="form" (ngSubmit)="save(form.getRawValue())">
        @for (key of keys; track key) {
          <mat-form-field
            ><mat-label>{{ key }}</mat-label
            ><input
              matInput
              [type]="key === 'marks' ? 'number' : 'text'"
              [formControlName]="key"
            /><mat-error>Check {{ key }}</mat-error></mat-form-field
          >
        }
        <button mat-flat-button [disabled]="form.invalid">Save</button>
      </form>
    } @else {
      <form #details="ngForm" (ngSubmit)="save(model)">
        <input
          name="name"
          placeholder="Student name"
          required
          minlength="2"
          [(ngModel)]="model.studentName"
        />
        <input
          name="roll"
          placeholder="Roll number"
          required
          pattern="[a-zA-Z0-9]+"
          [(ngModel)]="model.rollNumber"
        />
        <input
          name="email"
          placeholder="Email"
          required
          email
          [(ngModel)]="model.email"
        />
        <input
          name="department"
          placeholder="Department"
          required
          [(ngModel)]="model.department"
        />
        <input
          name="marks"
          placeholder="Marks"
          type="number"
          required
          min="0"
          max="100"
          [(ngModel)]="model.marks"
        />
        <button mat-flat-button [disabled]="details.invalid">Save</button>
      </form>
    }
    <small
      >All fields required. Use at least two letters for the name, an
      alphanumeric roll number, a valid email and marks from 0 to 100.</small
    >`,
})
class Profile {
  api = inject(StudentService);
  router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get("id"));
  message = "";
  reactive = true;
  form = inject(FormBuilder).nonNullable.group({
    studentName: ["", [Validators.required, Validators.minLength(2)]],
    department: ["", Validators.required],
    email: ["", [Validators.required, Validators.email]],
    rollNumber: [
      "",
      [Validators.required, Validators.pattern(/^[a-zA-Z0-9]+$/)],
    ],
    marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
  keys = Object.keys(this.form.controls);
  model: Student = this.form.getRawValue();
  toggle() {
    if (this.reactive) Object.assign(this.model, this.form.getRawValue());
    else this.form.patchValue(this.model);
    this.reactive = !this.reactive;
  }
  ngOnInit() {
    if (this.id)
      this.api.getStudentById(this.id).subscribe({
        next: (r) => {
          this.model = r;
          this.form.patchValue(r);
        },
        error: () => (this.message = "Profile unavailable"),
      });
  }
  save(s: Student) {
    (this.id
      ? this.api.updateStudent({ ...this.model, ...s, studentId: this.id })
      : this.api.addStudent(s)
    ).subscribe({
      next: () => this.router.navigateByUrl("/students"),
      error: () => (this.message = "Check permissions, email and roll number."),
    });
  }
}
@Component({
  selector: "campus-root",
  imports: [
    MatSidenavModule,
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    RouterLink,
  ],
  template: ` <app-header /><mat-sidenav-container
      ><mat-sidenav opened mode="side"
        ><p>Academic office</p>
        <a routerLink="/students">Directory</a></mat-sidenav
      ><mat-sidenav-content
        ><main><router-outlet /></main>
        <app-footer /></mat-sidenav-content
    ></mat-sidenav-container>`,
})
class App {}
bootstrapApplication(App, {
  providers: [
    provideAnimations(),
    provideHttpClient(
      withInterceptors([
        (req, next) =>
          next(
            token && req.url.startsWith("/api/")
              ? req.clone({ setHeaders: { Authorization: "Bearer " + token } })
              : req,
          ),
      ]),
    ),
    provideRouter([
      { path: "home", component: HomeComponent },
      { path: "students", component: StudentComponent },
      { path: "students/:id", component: Profile },
      { path: "add-student", component: Profile },
      { path: "**", redirectTo: "home" },
    ]),
  ],
});
