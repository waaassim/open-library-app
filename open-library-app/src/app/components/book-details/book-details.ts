import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../../services/book';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './book-details.html',
  styleUrls: ['./book-details.css']
})
export class BookDetailsComponent implements OnInit {
  book: any = null;
  bookId: string = '';
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.bookId = params['id'];
      this.loadBookDetails();
    });
  }

  loadBookDetails() {
    this.loading = true;
    this.bookService.getBookById(this.bookId).subscribe(data => {
      this.book = data;
      this.loading = false;
    });
  }

  getCoverUrl(bookOrId: any): string | null {
    if (!bookOrId) return null;

    // If a number/id was passed, treat it as a cover id
    if (typeof bookOrId === 'number' || /^[0-9]+$/.test(String(bookOrId))) {
      return `https://covers.openlibrary.org/b/id/${bookOrId}-L.jpg`;
    }

    const book = bookOrId;
    if (book.covers && Array.isArray(book.covers) && book.covers.length) {
      return `https://covers.openlibrary.org/b/id/${book.covers[0]}-L.jpg`;
    }

    if (book.cover_id) {
      return `https://covers.openlibrary.org/b/id/${book.cover_id}-L.jpg`;
    }

    if (book.cover_edition_key) {
      return `https://covers.openlibrary.org/b/olid/${book.cover_edition_key}-L.jpg`;
    }

    return null;
  }

  goBack() {
    this.router.navigate(['/']);
  }

  getDescription(): string {
    if (typeof this.book.description === 'string') {
      return this.book.description;
    } else if (this.book.description?.value) {
      return this.book.description.value;
    }
    return 'Aucune description disponible';
  }
}
