package lab;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
class StudentNotFoundException extends RuntimeException {}
class DuplicateStudentException extends RuntimeException {}
class InvalidMarksException extends RuntimeException {}
@RestControllerAdvice class Errors {
 @ExceptionHandler(StudentNotFoundException.class) @ResponseStatus(HttpStatus.NOT_FOUND)
 String missing(){return "Student not found";}
 @ExceptionHandler({DuplicateStudentException.class,org.springframework.dao.DataIntegrityViolationException.class})
 @ResponseStatus(HttpStatus.CONFLICT) String duplicate(){return "Check email, roll number and linked records";}
 @ExceptionHandler(InvalidMarksException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 String marks(){return "Enter marks from 0 to 100";}
 @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class) @ResponseStatus(HttpStatus.BAD_REQUEST)
 String invalid(org.springframework.web.bind.MethodArgumentNotValidException ex){
 var error=ex.getBindingResult().getFieldError();
 return error.getField()+" "+error.getDefaultMessage();
 }
}
