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

  employees: Employee[] = [];
  isLoading: boolean = true;
  totalCount: number = 0;

  //dropdown options
  departments: string[] = [];
  statuses: string[] = [];
  locations: string[] = [];

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((term) => {
      this.employeeService.setSearchTerm(term);
      this.refreshEmployee();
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
        next: (data: Employee[]) => {
          this.employeeService.setEmployees(data);

          //populate dropdown options
          this.departments = this.employeeService.getDepartments();
          this.statuses = this.employeeService.getStatuses();
          this.locations = this.employeeService.getLocations();

          this.refreshEmployee();
          this.totalCount = data.length;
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

  refreshEmployee(): void {
    this.employees = this.employeeService.getFilteredAndSortedEmployees();
  }

  //pagination getters
  get CurrentPage(): number {
    return this.employeeService.getCurrentPage();
  }
  get totalPage(): number {
    return this.employeeService.getTOtalPages();
  }

  get pageSize(): number {
    return this.employeeService.getPageSize();
  }

  get filteredCount(): number {
    return this.employeeService.getFilteredCOunt();
  }

  //pagination methods
  onPageChange(page: number) {
    this.employeeService.setPage(page);
    this.refreshEmployee();
  }
  onNextPage(): void {
    this.employeeService.nextPage();
    this.refreshEmployee();
  }
  onPreviousPage(): void {
    this.employeeService.previousPage();
    this.refreshEmployee();
  }
  get rangeStart(): number {
    if (this.filteredCount === 0) {
      return 0;
    }
    return (this.CurrentPage - 1) * this.pageSize + 1;
  }

  get rangeEnd(): number {
    const end = this.CurrentPage * this.pageSize;
    return end > this.filteredCount ? this.filteredCount : end;
  }

  get sortColumn(): string {
    return this.employeeService.getSortColumn();
  }

  get sortDirection(): string {
    return this.employeeService.getSortDirection();
  }

  onSearch(term: string): void {
    this.searchSubject.next(term);
  }

  onSort(column: string): void {
    this.employeeService.setSort(column);
    this.refreshEmployee();
  }

  //Drop down handlers
  onDepartmentFilter(department: string): void {
    this.employeeService.setDepartmentFilter(department);
    this.refreshEmployee();
  }

  onLocationFilter(location: string): void {
    this.employeeService.setLocationFilter(location);
    this.refreshEmployee();
  }
  onStatusFilter(status: string): void {
    this.employeeService.setStatusFilter(status);
    this.refreshEmployee();
  }

  //Pagination numbers
  get pageNumbers(): number[] {
    return [...Array(this.totalPage).keys()].map((i) => i + 1);
  }
}
