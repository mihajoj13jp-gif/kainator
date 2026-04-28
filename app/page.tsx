import { GuuchanProvider } from './contexts/GuuchanContext';
import KainatorApp from './components/KainatorApp';

export default function Home() {
  return (
    <GuuchanProvider>
      <KainatorApp />
    </GuuchanProvider>
  );
}
