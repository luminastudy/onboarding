import { redirect } from 'next/navigation';

export default function HomePage(): never {
  // Root path redirects to welcome step
  redirect('/welcome');
}
