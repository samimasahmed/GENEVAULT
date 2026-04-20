import { render } from '@testing-library/react';
import App from './App';

jest.mock('./Home', () => () => <div data-testid="mock-home">Mock Home</div>);

test('renders app without crashing', () => {
  render(<App />);
});
