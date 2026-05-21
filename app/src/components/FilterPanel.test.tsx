import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FilterPanel from './FilterPanel';

describe('FilterPanel', () => {
  it('emits filter object when color toggled', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'R' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ colors: ['R'] }));
  });

  it('emits filter object when text typed', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Oracle text'), { target: { value: 'creature' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ text: 'creature' }));
  });
});
