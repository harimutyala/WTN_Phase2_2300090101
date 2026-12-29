interface Profile {
  details(): string;
}
class Student implements Profile {
  constructor(
    public name: string,
    public marks: number,
  ) {}
  details(): string {
    return (
      this.name + " " + this.marks + " " + (this.marks >= 40 ? "Pass" : "Fail")
    );
  }
}
class Graduate extends Student {
  override details() {
    return "Graduate " + super.details();
  }
}
const students: Student[] = [new Student("Dev", 35), new Graduate("Mira", 85)];
function display(rows: Profile[]): void {
  for (const row of rows) console.log(row.details());
}
display(students);
