import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ServiceCard from './ServiceCard.jsx';

const service = {
  id: 3,
  name: 'Замена масла',
  category: 'Техобслуживание',
  description: 'Описание услуги',
  price_rub: 2500,
  duration_minutes: 60,
};

describe('ServiceCard', () => {
  it('показывает данные услуги и ссылку на детали', () => {
    render(
      <MemoryRouter>
        <ServiceCard service={service} />
      </MemoryRouter>
    );
    expect(screen.getByText('Замена масла')).toBeInTheDocument();
    expect(screen.getByText('Техобслуживание')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/services/3');
  });
});
