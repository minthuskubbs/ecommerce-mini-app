import { redirect } from 'next/navigation';

// Root path just redirects — middleware handles auth routing
export default function Home() {
  redirect('/products');
}
