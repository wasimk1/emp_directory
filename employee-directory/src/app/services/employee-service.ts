import { inject, Injectable, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Employee } from '../models/employee.models';
import { combineAll, Observable } from 'rxjs';
import { reportUnhandledError } from 'rxjs/internal/util/reportUnhandledError';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private apiUrl: string = `${environment.apiUrl}/employees`;
  private http: HttpClient = inject(HttpClient);

  private allEmployees: Employee[] = [];
  private searchTerm: string = '';
  private sortColumn: string = '';
  private sortDirection: 'asc' | 'desc' = 'asc';

  //Filter properties
  private filterDepartment: string = '';
  private filterStatus: string = '';
  private filterLocation: string = '';

  //pagination
  private currentPage: number = 1;
  private pageSize: number = 10;
  private filteredCount: number = 0;

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }
  setEmployees(employees: Employee[]): void {
    this.allEmployees = employees;
  }

  getSortColumn(): string {
    return this.sortColumn;
  }
  getSortDirection(): 'asc' | 'desc' {
    return this.sortDirection;
  }
  getFilteredAndSortedEmployees(): Employee[] {
    let result = [...this.allEmployees];
    //apply search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter((employee: Employee) => {
        return (
          employee.firstName.toLowerCase().includes(term) ||
          employee.lastName.toLowerCase().includes(term) ||
          employee.email.toLowerCase().includes(term) ||
          employee.department.toLowerCase().includes(term) ||
          employee.location.toLowerCase().includes(term)
        );
      });
    }

    //apply filters
    if (this.filterDepartment) {
      result = result.filter((emp) => emp.department === this.filterDepartment);
    }

    if (this.filterStatus) {
      result = result.filter((emp) => emp.status === this.filterStatus);
    }

    if (this.filterLocation) {
      result = result.filter((emp) => emp.location === this.filterLocation);
    }

    //apply sort
    result = this.applySort(result);
    this.filteredCount = result.length;

    //apply pagination
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex - this.pageSize;
    result = result.slice(startIndex, endIndex);
    return result;
  }

  setSearchTerm(term: string): void {
    this.searchTerm = term;
    this.currentPage = 1;
  }
  setSort(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  }

  private applySort(employees: Employee[]): Employee[] {
    if (!this.sortColumn) {
      return employees;
    }

    return employees.sort((a: Employee, b: Employee) => {
      const valueA = a[this.sortColumn as keyof Employee];
      const valueB = b[this.sortColumn as keyof Employee];

      let comparison = 0;
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        comparison = valueA.toLowerCase().localeCompare(valueB.toLowerCase());
      } else if (typeof valueA === 'number' && typeof valueB === 'number') {
        comparison = valueA - valueB;
      }
      return this.sortDirection === 'desc' ? comparison * -1 : comparison;
    });
  }

  //Get unique value for dropdowns
  getDepartments(): string[] {
    const departments: string[] = this.allEmployees.map((emp) => emp.department);
    return [...new Set(departments)].sort(); //Set gives you unique value in an array
  }

  getStatuses(): string[] {
    const statuses: string[] = this.allEmployees.map((emp) => emp.status);
    return [...new Set(statuses)].sort(); //Set gives you unique value in an array
  }

  getLocations(): string[] {
    const locations: string[] = this.allEmployees.map((emp) => emp.location);
    return [...new Set(locations)].sort(); //Set gives you unique value in an array
  }

  //Filter setter
  setDepartmentFilter(department: string): void {
    this.filterDepartment = department;
    this.currentPage = 1;
  }
  setStatusFilter(status: string): void {
    this.filterStatus = status;
    this.currentPage = 1;
  }
  setLocationFilter(location: string): void {
    this.filterLocation = location;
    this.currentPage = 1;
  }

  //Pagination getters
  getCurrentPage(): number {
    return this.currentPage;
  }
  getPageSize(): number {
    return this.pageSize;
  }

  getTOtalPages(): number {
    return Math.ceil(this.filteredCount / this.pageSize);
  }

  getFilteredCOunt(): number {
    return this.filteredCount;
  }

  //pagination setters
  setPage(page: number): void {
    if (page < 1) {
      return;
    }
    if (page > this.getTOtalPages()) {
      return;
    }
    this.currentPage = page;
  }

  nextPage(): void {
    if (this.currentPage < this.getTOtalPages()) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
}
