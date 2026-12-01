'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { buyerResources } from '../lib/buyer-resources';
import { LeadForm } from './lead-form';
import { Arrow } from './site';

export function BuyerResources() {
  const dialog = useRef(null);
  const id = useId();
  const headingId = id + '-heading';
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (selected && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function openRequest(event, resource) {
    if (!dialog.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setSelected(resource);
  }

  return (
    <section className="section buyer-resources" id="buyer-resources" aria-labelledby="buyer-resources-title">
      <div className="shell">
        <div className="section-heading section-heading-wide">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> Buyer information</p>
            <h2 id="buyer-resources-title">Arbor Grove Floor Plans, Price List &amp; Site Plan</h2>
          </div>
          <p>Buying a Royal Pine Homes townhome in Castlemore, Brampton? Choose what you’d like to review and Team Arora will follow up with the available details.</p>
        </div>
        <div className="buyer-resource-grid">
          {buyerResources.map(resource => (
            <article className="buyer-resource-card" key={resource.id}>
              <div className="buyer-resource-preview" aria-hidden="true">
                <span className={'buyer-resource-paper buyer-resource-paper-' + resource.preview}><i /><i /><i /></span>
                <span className="buyer-resource-lock"><i /></span>
                <span className="buyer-resource-preview-label">Register to request</span>
                <span className="buyer-resource-preview-caption">Illustrative preview</span>
              </div>
              <div className="buyer-resource-copy">
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <a className="button button-outline buyer-resource-action" href="#register"
                  aria-haspopup="dialog" aria-controls={id} onClick={event => openRequest(event, resource)}>
                  {resource.action} <Arrow />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
      <dialog className="buyer-resource-dialog" id={id} ref={dialog} aria-labelledby={headingId}
        onClose={() => setSelected(null)}>
        {selected && <>
          <LeadForm headingId={headingId} requestedResource={selected} />
          <button className="buyer-resource-close" type="button" aria-label="Close request form"
            onClick={() => dialog.current.close()}>×</button>
        </>}
      </dialog>
    </section>
  );
}
