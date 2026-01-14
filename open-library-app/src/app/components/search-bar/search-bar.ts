import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.css']
})
export class SearchBarComponent {
  @Output() searchByTitle = new EventEmitter<string>();
  @Output() searchByYear = new EventEmitter<number>();
  @Output() searchByCategory = new EventEmitter<string>();

  titleQuery: string = '';
  yearQuery: number | null = null;
  category: string = '';

  categories: Array<{ label: string; value: string }> = [
    { label: 'Informatique', value: 'computers' },
    { label: 'Science', value: 'science' },
    { label: 'Histoire', value: 'history' },
    { label: 'Art', value: 'art' },
    { label: 'Fiction', value: 'fiction' }
  ];

  onSearchTitle() {
    if (this.titleQuery.trim()) {
      this.searchByTitle.emit(this.titleQuery);
    }
  }

  onSearchYear() {
    if (this.yearQuery) {
      this.searchByYear.emit(this.yearQuery);
    }
  }

  onSearchCategory() {
    if (this.category) {
      this.searchByCategory.emit(this.category);
    }
  }
}
