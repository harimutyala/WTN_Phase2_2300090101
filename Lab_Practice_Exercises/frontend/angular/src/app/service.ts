import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
export interface Student {
  studentId?: number;
  studentName: string;
  email: string;
  department: string;
  marks: number;
  rollNumber?: string;
  gender?: string;
}
export let token = "";
@Injectable({ providedIn: "root" })
export class StudentService {
  http = inject(HttpClient);
  url = "/api/students";
  login(username: string, password: string) {
    return this.http.post<{ token: string }>(this.url + "/login", {
      username,
      password,
    });
  }
  authorize(t: string) {
    token = t;
  }
  getStudents() {
    return this.http.get<Student[]>(this.url + "?size=500");
  }
  getStudentById(id: number) {
    return this.http.get<Student>(this.url + "/" + id);
  }
  addStudent(s: Student) {
    return this.http.post<Student>(this.url, s);
  }
  updateStudent(s: Student) {
    return this.http.put<Student>(this.url + "/" + s.studentId, s);
  }
  deleteStudent(id: number) {
    return this.http.delete(this.url + "/" + id);
  }
}
