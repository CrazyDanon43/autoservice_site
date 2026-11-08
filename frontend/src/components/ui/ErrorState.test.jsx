import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ErrorState from './ErrorState.jsx';

describe('ErrorState', () => {
  it('показывает сообщение и кнопку повтора', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Ошибка сети" onRetry={onRetry} />);
    expect(screen.getByText('Ошибка сети')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
