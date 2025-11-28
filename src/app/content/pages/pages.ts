import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

// Angular Editor
import { AngularEditorModule, AngularEditorConfig } from '@kolkov/angular-editor';

type PageStatus = 'published' | 'draft' | 'archived';

export interface Page {
  id?: string;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  status: PageStatus;
  featuredImage?: string;
  tags?: string | string[];       // support both formats
  category?: string;
  publishDate?: string;
  author?: string;
}

@Component({
  selector: 'app-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, AngularEditorModule],
  templateUrl: './pages.html',
  styleUrls: ['./pages.scss'],
})
export class PagesComponent implements OnInit {
  pages: Page[] = [];
  filteredPages: Page[] = [];

  searchTerm = '';

  isLoading = true;
  error: string | null = null;

  showNewModal = false;
  showEditModal = false;
  showPreviewModal = false;

  isSaving = false;

  newPage: Page = this.emptyPage();
  editPageObj: Page = this.emptyPage();
  currentPreviewPage: Page | null = null;

  private readonly apiUrl = 'https://localhost:7090/api/Pages';

  // from ?editId= in URL (Latest Activity)
  private pendingEditId: string | null = null;

  // for animation assignment to correct card
  highlightId: string | null = null;

  // MAIN PAGE / SECTION OPTIONS
  mainPageOptions: string[] = [
    'Home',
    'Stock',
    'Services',
    'About Us',
    'Contact',
    'News'
  ];

  // Tag color mapping (for HTML tags extracted from content)
  readonly tagColorMap: Record<string, string> = {
    '<h1>': 'tag-blue',
    '<p>': 'tag-green',
    '<a>': 'tag-red',
  };

  // AngularEditor config
  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '250px',
    minHeight: '0',
    maxHeight: 'auto',
    width: 'auto',
    minWidth: '0',
    enableToolbar: true,
    showToolbar: true,
    translate: 'no',
    placeholder: 'Write the page content here...',
    defaultParagraphSeparator: 'p',
    defaultFontName: 'Arial',
    defaultFontSize: '3',

    fonts: [
      { class: 'arial', name: 'Arial' },
      { class: 'times-new-roman', name: 'Times New Roman' },
      { class: 'calibri', name: 'Calibri' },
      { class: 'comic-sans-ms', name: 'Comic Sans MS' },
      { class: 'verdana', name: 'Verdana' },
    ],

    toolbarHiddenButtons: [
      [
      ],
    ],
  };

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // read ?editId= if present
    this.route.queryParamMap.subscribe(params => {
      this.pendingEditId = params.get('editId');
    });

    this.loadPages();
  }

  private emptyPage(): Page {
    return {
      title: '',
      slug: '',
      description: '',
      content: '',
      status: 'draft',
      featuredImage: '',
      tags: '',
      category: '',
      publishDate: '',
      author: '',
    };
  }

  // LOAD PAGES

  loadPages(): void {
    this.isLoading = true;
    this.error = null;

    this.http.get<Page[]>(this.apiUrl).subscribe({
      next: data => {
        console.log('Pages from API:', data);
        
        // Store pages as-is from API
        this.pages = Array.isArray(data) ? data : [];
        this.filteredPages = [...this.pages];
        this.isLoading = false;

        // if coming from Latest Activity, highlight the card
        if (this.pendingEditId) {
          const p = this.pages.find(x => x.id === this.pendingEditId);
          if (p && p.id) {
            this.highlightId = p.id;

            // remove highlight after 1.2s
            setTimeout(() => {
              this.highlightId = null;
            }, 1200);
          }
        }
      },
      error: err => {
        console.error('Pages API error:', err);
        this.error = 'Failed to load pages.';
        this.isLoading = false;
      },
    });
  }

  // SEARCH

  onSearchChange(): void {
    const query = this.searchTerm.toLowerCase().trim();

    if (!query) {
      this.filteredPages = [...this.pages];
      return;
    }

    this.filteredPages = this.pages.filter(p =>
      (p.title || '').toLowerCase().includes(query) ||
      (p.slug || '').toLowerCase().includes(query) ||
      (p.description || '').toLowerCase().includes(query) ||
      this.stripHtml(p.content || '').toLowerCase().includes(query) ||
      (p.category || '').toLowerCase().includes(query)
    );
  }

  // NEW PAGE MODAL

  openNewModal(): void {
    this.newPage = this.emptyPage();
    this.showNewModal = true;
  }

  closeNewModal(): void {
    this.showNewModal = false;
  }

  saveNewPage(): void {
    if (!this.newPage.title || !this.newPage.slug) {
      alert('Title and slug are required.');
      return;
    }

    this.isSaving = true;

    const payload: any = {
      ...this.newPage,
      tags: typeof this.newPage.tags === 'string'
        ? this.newPage.tags.split(',').map(t => t.trim()).filter(t => !!t)
        : (this.newPage.tags || []),
    };

    // Don't send id field (prevents "string" error)
    delete payload.id;

    this.http.post<Page>(this.apiUrl, payload).subscribe({
      next: created => {
        this.pages = [created, ...this.pages];
        this.filteredPages = [...this.pages];
        this.isSaving = false;
        this.showNewModal = false;
      },
      error: err => {
        console.error('Failed to save page:', err);
        this.isSaving = false;
        alert('Failed to save page.');
      },
    });
  }

  // ============================================
  // EDIT PAGE MODAL
  // ============================================

  openEditModal(page: Page): void {
    const anyPage: any = page;

    this.editPageObj = {
      ...page,
      tags: Array.isArray(anyPage.tags)
        ? anyPage.tags.join(', ')
        : (page.tags || ''),
    };

    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  saveEditPage(): void {
    if (!this.editPageObj.id) return;

    this.isSaving = true;

    const payload: any = {
      ...this.editPageObj,
      tags: typeof this.editPageObj.tags === 'string'
        ? this.editPageObj.tags.split(',').map(t => t.trim()).filter(t => !!t)
        : (this.editPageObj.tags || []),
    };

    this.http
      .put(`${this.apiUrl}/${this.editPageObj.id}`, payload)
      .subscribe({
        next: () => {
          const i = this.pages.findIndex(p => p.id === this.editPageObj.id);
          if (i !== -1) {
            this.pages[i] = { ...this.editPageObj };
          }
          
          this.filteredPages = [...this.pages];
          this.isSaving = false;
          this.showEditModal = false;
        },
        error: err => {
          console.error('Failed to update page:', err);
          this.isSaving = false;
          alert('Failed to update page.');
        },
      });
  }

  // PREVIEW PAGE MODAL

  openPreview(page: Page): void {
    this.currentPreviewPage = page;
    this.showPreviewModal = true;
  }

  closePreview(): void {
    this.currentPreviewPage = null;
    this.showPreviewModal = false;
  }

  // DELETE PAGE

  deletePage(): void {
    if (!this.editPageObj.id) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete page "${this.editPageObj.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;

    this.http.delete(`${this.apiUrl}/${this.editPageObj.id}`).subscribe({
      next: () => {
        this.pages = this.pages.filter(p => p.id !== this.editPageObj.id);
        this.filteredPages = this.filteredPages.filter(
          p => p.id !== this.editPageObj.id
        );

        this.isSaving = false;
        this.showEditModal = false;
      },
      error: err => {
        console.error('Failed to delete page:', err);
        this.isSaving = false;
        alert('Failed to delete page.');
      },
    });
  }

  // HELPER METHODS

  // Extract HTML tags from content (for tag display)
  private extractTags(content: string): string[] {
    const tags: Set<string> = new Set();
    
    // Check for common HTML tags
    if (content.includes('<h1>') || content.includes('<h1 ')) tags.add('<h1>');
    if (content.includes('<p>') || content.includes('<p ')) tags.add('<p>');
    if (content.includes('<a>') || content.includes('<a ')) tags.add('<a>');
    
    return Array.from(tags);
  }

  // Get extracted tags for a specific page (used in template)
  getExtractedTags(page: Page): string[] {
    return this.extractTags(page.content || '');
  }

  tagClass(tag: string): string {
    return this.tagColorMap[tag] ?? 'tag-neutral';
  }

  statusClass(status: PageStatus | string): string {
    return `status-${status.toLowerCase()}`;
  }

  // Strip HTML tags for search and preview
  stripHtml(html: string): string {
    const div = document.createElement('div');
    div.innerHTML = html || '';
    return div.textContent || div.innerText || '';
  }
}