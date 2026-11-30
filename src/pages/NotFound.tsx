import { Link } from 'react-router-dom';
import { EmptyState, Button } from '../components/ui';
import { Compass } from 'lucide-react';
export function NotFound() {
  return <EmptyState icon={<Compass />} title="Page not found" action={<Link to="/"><Button variant="primary">Back to dashboard</Button></Link>}>This page or item does not exist. It may have been deleted or archived.</EmptyState>;
}
