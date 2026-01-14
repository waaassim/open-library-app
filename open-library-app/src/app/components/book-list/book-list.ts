import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BookService } from '../../services/book';
import { CommonModule } from '@angular/common';
import { SearchBarComponent } from '../search-bar/search-bar';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, SearchBarComponent],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css']
})
export class BookListComponent implements OnInit {
  booksList: any[] = [];
  loading: boolean = false;
  categories = [
    { label: 'Informatique', value: 'computers' },
    { label: 'Science', value: 'science' },
    { label: 'Histoire', value: 'history' },
    { label: 'Art', value: 'art' },
    { label: 'Fiction', value: 'fiction' }
  ];

  categorySections: Array<{ label: string; value: string; works: any[] }> = [];

  constructor(
    private bookService: BookService,
    private router: Router,
    private cart: CartService
  ) { }

  addToCart(book: any) {
    this.cart.add({ title: book.title, cover_id: book.cover_id, quantity: 1 });
  }

  buy(book: any) {
    this.addToCart(book);
    alert('Livre ajouté au panier. Procédez au paiement dans le panier.');
  }

  ngOnInit(): void {
    this.loadCategoriesSections();
  }

  loadCategoriesSections() {
    // Initialize with empty sections first
    this.categorySections = this.categories.map(c => ({ label: c.label, value: c.value, works: [] }));

    // Load each category independently and update progressively
    this.categories.forEach((category, idx) => {
      this.bookService.getBooksBySubject(category.value).subscribe(
        (res) => {
          const works = (res.works || []).slice(0, 12);
          // Normalize and compute an initial cover URL (if any) to show quickly
          const normalized = works.map((w: any) => {
            const copy: any = { ...w };
            copy._coverUrl = this.getCoverUrl(copy);
            return copy;
          });

          this.categorySections[idx] = { label: category.label, value: category.value, works: normalized };
          // Force Angular to detect changes
          this.categorySections = [...this.categorySections];

          // Diagnostic: log how many works have an initial cover
          const initialWithCover = normalized.filter((x: any) => !!x._coverUrl).length;
          console.debug(`[books] category=${category.value} initial covers=${initialWithCover}/${normalized.length}`);

          // For works that don't expose cover fields, fetch work details to get `covers`
          normalized.forEach((work: any, widx: number) => {
            const hasCover = work.cover_id || work.cover_i || (work.covers && work.covers.length) || work.cover_edition_key || (work.edition_key && work.edition_key.length);
            if (!hasCover && work.key) {
              // work.key is like '/works/OLxxxxW'
              const workId = String(work.key).replace('/works/', '').replace('/', '');
              if (workId) {
                this.bookService.getBookById(workId).subscribe(detail => {
                  if (detail) {
                    if (detail.covers && Array.isArray(detail.covers) && detail.covers.length) {
                      work.covers = detail.covers;
                    }
                    if (detail.cover_id) {
                      work.cover_id = detail.cover_id;
                    }
                    if (detail.cover_edition_key) {
                      work.cover_edition_key = detail.cover_edition_key;
                    }
                    // recompute cover url
                    work._coverUrl = this.getCoverUrl(work);
                    // update the section to trigger change detection
                    const updated = [...this.categorySections];
                    updated[idx] = { ...updated[idx], works: [...updated[idx].works] };
                    this.categorySections = updated;
                    const nowWithCover = normalized.filter((x: any) => !!x._coverUrl).length;
                    console.debug(`[books] category=${category.value} updated covers=${nowWithCover}/${normalized.length} (workId=${workId})`);
                  }
                }, err => {
                  // ignore individual failures
                });
              }
            }
          });
        },
        (error) => {
          console.error(`Error loading ${category.label}:`, error);
        }
      );
    });
  }

  searchByTitle(title: string) {
    this.loading = true;
    this.bookService.searchByTitle(title).subscribe((data) => {
      this.booksList = data.docs;
      this.loading = false;
    });
  }

  searchByYear(year: number) {
    this.loading = true;
    this.bookService.searchByYear(year).subscribe((data) => {
      this.booksList = data.docs;
      this.loading = false;
    });
  }

  searchByCategory(category: string) {
    this.loading = true;
    this.bookService.getBooksBySubject(category).subscribe((data) => {
      this.booksList = data.works || [];
      this.loading = false;
    });
  }

  getCoverUrl(book: any): string | null {
    if (!book) return null;

    // common OpenLibrary fields: cover_id, cover_i, covers (array), cover_edition_key
    if (book.cover_id) {
      return `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
    }

    if (book.cover_i) {
      return `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
    }

    if (book.covers && Array.isArray(book.covers) && book.covers.length) {
      return `https://covers.openlibrary.org/b/id/${book.covers[0]}-M.jpg`;
    }

    if (book.cover_edition_key) {
      return `https://covers.openlibrary.org/b/olid/${book.cover_edition_key}-M.jpg`;
    }

    // search API uses 'cover_i' on docs, sometimes 'cover_edition_key' or 'edition_key'
    if (book.edition_key && Array.isArray(book.edition_key) && book.edition_key.length) {
      return `https://covers.openlibrary.org/b/olid/${book.edition_key[0]}-M.jpg`;
    }

    return null;
  }

  viewDetails(book: any) {
    const bookId = book.key.replace('/works/', '');
    this.router.navigate(['/book', bookId]);
  }
}
