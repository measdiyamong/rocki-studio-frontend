import { khCurrencyPipe } from './currency-pipe';

describe('khCurrencyPipe', () => {
  it('create an instance', () => {
    const pipe = new khCurrencyPipe();
    expect(pipe).toBeTruthy();
  });
});
