import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private baseUrl = 'https://openlibrary.org';

  constructor(private http: HttpClient) { }

  // Récupérer tous les livres d'informatique
  getBooks(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/subjects/computers.json`);
  }

  // Récupérer un livre par son ID
  getBookById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/works/${id}.json`);
  }

  // Rechercher par titre
  searchByTitle(title: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/search.json?title=${title}`);
  }

  // Rechercher par année
  searchByYear(year: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/search.json?first_publish_year=${year}`);
  }

  // Récupérer par sujet/catégorie
  getBooksBySubject(subject: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/subjects/${subject}.json`).pipe(
      map(res => {
        if (!res || !res.works) return res;
        const works = (res.works || []).map((w: any) => {
          const work = { ...w };
          work._coverUrl = this.getCoverUrlFromWork(work);
          return work;
        });
        return { ...res, works };
      })
    );
  }

  private getCoverUrlFromWork(work: any): string | null {
    if (!work) return null;
    if (work.cover_id) return `https://covers.openlibrary.org/b/id/${work.cover_id}-M.jpg`;
    if (work.cover_i) return `https://covers.openlibrary.org/b/id/${work.cover_i}-M.jpg`;
    if (work.covers && Array.isArray(work.covers) && work.covers.length) return `https://covers.openlibrary.org/b/id/${work.covers[0]}-M.jpg`;
    if (work.cover_edition_key) return `https://covers.openlibrary.org/b/olid/${work.cover_edition_key}-M.jpg`;
    if (work.edition_key && Array.isArray(work.edition_key) && work.edition_key.length) return `https://covers.openlibrary.org/b/olid/${work.edition_key[0]}-M.jpg`;
    return null;
  }
}
