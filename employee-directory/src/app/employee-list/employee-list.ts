import { Component, inject, OnInit } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { EmployeeService } from '../services/employee-service';
import { Employee } from '../models/employee.models';
import { finalize, Subject, debounceTime, distinctUntilChanged } from 'rxjs';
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
  private searchSubject: Subject<string> = new Subject<string>();

  allemployees: Employee[] = [];
  employees: Employee[] = [];
  isLoading: boolean = true;
  searchTerm: string = '';

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((term) => {
      this.searchTerm = term;
      this.filterEmployee();
    });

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
          this.allemployees = response;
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

  onSearch(term: string): void {
    this.searchSubject.next(term);
  }
  filterEmployee(): void {
    if (!this.searchTerm.trim()) {
      this.employees = this.allemployees;
    }

    const term = this.searchTerm.toLowerCase().trim();

    this.employees = this.allemployees.filter((employee: Employee) => {
      return (
        employee.firstName.toLowerCase().includes(term) ||
        employee.lastName.toLowerCase().includes(term) ||
        employee.email.toLowerCase().includes(term) ||
        employee.department.toLowerCase().includes(term)
      );
    });
  }
}
