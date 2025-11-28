import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="unauthorized-container">
      <div class="unauthorized-card">
        <div class="icon-wrapper">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" stroke-width="2"/>
            <line x1="15" y1="9" x2="9" y2="15" stroke-width="2"/>
            <line x1="9" y1="9" x2="15" y2="15" stroke-width="2"/>
          </svg>
        </div>
        
        <h1>Access Denied</h1>
        <p class="message">You don't have permission to access this page.</p>
        <p class="hint">This page is restricted to administrators only.</p>
        
        <div class="button-group">
          <button class="btn-primary" (click)="goHome()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            Go to Dashboard
          </button>
          <button class="btn-secondary" (click)="goBack()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
            Go Back
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      min-height: calc(100vh - 4rem);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
    }

    .unauthorized-card {
      background: white;
      padding: 3rem 2rem;
      border-radius: 1rem;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      text-align: center;
      max-width: 500px;
      width: 100%;
    }

    .icon-wrapper {
      display: flex;
      justify-content: center;
      margin-bottom: 2rem;
      
      svg {
        color: #ef4444;
        stroke-width: 2;
        animation: shake 0.5s ease-in-out;
      }
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-10px); }
      75% { transform: translateX(10px); }
    }

    h1 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 1rem;
      color: #1f2937;
    }

    .message {
      color: #4b5563;
      margin: 0 0 0.5rem;
      font-size: 1.125rem;
      line-height: 1.6;
    }

    .hint {
      font-size: 0.95rem;
      color: #9ca3af;
      margin: 0 0 2.5rem;
    }

    .button-group {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;

      button {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.875rem 1.75rem;
        border-radius: 0.5rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
        font-size: 1rem;

        svg {
          stroke-width: 2;
          flex-shrink: 0;
        }
      }

      .btn-primary {
        background: #667eea;
        color: white;

        &:hover {
          background: #5568d3;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .btn-secondary {
        background: white;
        color: #4b5563;
        border: 2px solid #e5e7eb;

        &:hover {
          background: #f9fafb;
          border-color: #d1d5db;
          transform: translateY(-2px);
        }

        &:active {
          transform: translateY(0);
        }
      }
    }

    @media (max-width: 640px) {
      .unauthorized-card {
        padding: 2rem 1.5rem;
      }

      h1 {
        font-size: 1.5rem;
      }

      .button-group {
        flex-direction: column;

        button {
          width: 100%;
          justify-content: center;
        }
      }
    }
  `]
})
export class UnauthorizedComponent {
  constructor(private router: Router) {}

  goBack(): void {
    window.history.back();
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }
}