import { Component, inject, OnInit } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { EmployeeService } from '../services/employee-service';
import { Employee } from '../models/employee.models';
import { finalize } from 'rxjs';
import { DatePipe, DecimalPipe } from '@angular/common';

@Component({
  imports: [DecimalPipe, DatePipe],
  selector: 'app-employee-list',
  styleUrl: './employee-list.css',
  templateUrl: './employee-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class EmployeeList implements OnInit {
  private employeeService: EmployeeService = inject(EmployeeService);
  employees: Employee[] = [];
  isLoading: boolean = true;

  ngOnInit(): void {
    this.isLoading = true;
    this.employeeService
      .getEmployees()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.employees = response;
          this.isLoading = false;
        },
        error: (error) => {
          console.error(error);
        },
        complete: () => {
          console.log('Employee list fetch complete.');
          this.isLoading = false;
        },
      });
  }
}
