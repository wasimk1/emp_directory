import { inject, Injectable, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Employee } from '../models/employee.models';
import { combineAll, Observable } from 'rxjs';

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
    return result;
  }

  setSearchTerm(term: string): void {
    this.searchTerm = term;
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
  }
  setStatusFilter(status: string): void {
    this.filterStatus = status;
  }
  setLocationFilter(location: string): void {
    this.filterLocation = location;
  }

  //apply department filter
}
