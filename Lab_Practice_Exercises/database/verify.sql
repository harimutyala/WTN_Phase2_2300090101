SELECT student_id,student_name,email FROM studentdb.student ORDER BY student_id;
SELECT department, COUNT(*) AS students, AVG(marks) AS average_marks
FROM studentdb.student GROUP BY department;
SELECT s.student_name,c.course_name,m.score FROM marksdb.mark m
JOIN studentdb.student s ON s.student_id=m.student_id
JOIN coursedb.course c ON c.course_id=m.course_id ORDER BY m.score DESC;
SELECT * FROM studentdb.student WHERE marks NOT BETWEEN 0 AND 100;
