import { Layout } from '../components/Layout';
import { useUser } from '../hooks/useUser';

/** Placeholder home page. Replace with the real design. */
export default function Home() {
  const { user } = useUser();
  return (
    <Layout title={`Hi ${user?.nickname ?? user?.first ?? ''}!`}>
      <p>Home page placeholder.</p>
    </Layout>
  );
}
