import { createFileRoute } from '@tanstack/react-router';
import { assets } from '../../assets';
import { PdfViewer } from '../../components/pdf-viewer';

export const Route = createFileRoute('/services/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <PdfViewer
      src={assets.servicesCatalogue}
      title="Services Catalogue · Aryan Thakur"
    />
  );
}
