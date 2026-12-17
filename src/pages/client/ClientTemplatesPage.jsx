import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TemplateGalleryPage } from '../public/TemplateGalleryPage';
import { useClientTenant } from '../../context/ClientTenantContext';
import { ConfirmModal } from '../../components/common/ConfirmModal';

export function ClientTemplatesPage() {
  const { applyTemplate } = useClientTenant();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [pendingTemplate, setPendingTemplate] = useState(null);
  const [applying, setApplying] = useState(false);

  const tenantQuery = searchParams.get('tenantId') ? `?tenantId=${encodeURIComponent(searchParams.get('tenantId'))}` : '';

  const confirmApply = async () => {
    if (!pendingTemplate) return;
    setApplying(true);
    const res = await applyTemplate(pendingTemplate);
    setApplying(false);
    setPendingTemplate(null);
    if (res) {
      navigate(`/client/pages${tenantQuery}`);
    }
  };

  return (
    <>
      <TemplateGalleryPage mode="client" onSelectForClient={(tpl) => setPendingTemplate(tpl)} />
      <ConfirmModal
        open={Boolean(pendingTemplate)}
        title="Apply Website Template?"
        message={`Applying "${pendingTemplate?.name}" (${pendingTemplate?.category}) will update your Draft layout and starter sections while keeping your business contact info and published site intact until you publish.`}
        confirmLabel={applying ? 'Applying...' : 'Apply & Open Studio'}
        onCancel={() => setPendingTemplate(null)}
        onConfirm={confirmApply}
      />
    </>
  );
}
