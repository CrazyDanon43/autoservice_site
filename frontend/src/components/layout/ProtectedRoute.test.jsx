import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

describe('ProtectedRoute', () => {
  beforeEach(() => localStorage.clear());

  it('редиректит неавторизованного на /login', () => {
    render(
      <MemoryRouter initialEntries={['/secret']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Страница входа</div>} />
            <Route path="/secret" element={<ProtectedRoute><div>Секрет</div></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('Страница входа')).toBeInTheDocument();
    expect(screen.queryByText('Секрет')).not.toBeInTheDocument();
  });

  it('пускает авторизованного клиента', () => {
    localStorage.setItem('autoservice.auth', JSON.stringify({ token: 't', user: { id: 1, role: 'client' } }));
    render(
      <MemoryRouter initialEntries={['/secret']}>
        <AuthProvider>
          <Routes>
            <Route path="/secret" element={<ProtectedRoute><div>Секрет</div></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('Секрет')).toBeInTheDocument();
  });
});
