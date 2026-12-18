import { createFileRoute } from '@tanstack/react-router';
import { assets } from '../../assets';
import { PdfViewer } from '../../components/pdf-viewer';

export const Route = createFileRoute('/resume/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <PdfViewer src={assets.resume} title="Resume · Aryan Thakur" />;
}
