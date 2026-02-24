'use client';

import { Client } from '@/types';
import { GlassPanel } from '@/components/jarvis';
import { User } from 'lucide-react';

interface ClientInfoProps {
  client: Client;
  onChange: (client: Client) => void;
}

export function ClientInfo({ client, onChange }: ClientInfoProps) {
  const handleChange = (field: keyof Client, value: string) => {
    onChange({ ...client, [field]: value });
  };

  return (
    <GlassPanel className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-jarvis-cyan/10 border border-jarvis-cyan/30 flex items-center justify-center">
          <User className="text-jarvis-cyan" size={18} />
        </div>
        <h3 className="font-display text-lg uppercase tracking-wider text-jarvis-cyan">
          Informations Client
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="label-jarvis">Nom du Client *</label>
          <input
            type="text"
            value={client.nom}
            onChange={e => handleChange('nom', e.target.value)}
            className="input-jarvis"
            placeholder="Ex: M. Jean Martin"
            required
          />
        </div>

        <div>
          <label className="label-jarvis">Adresse d&apos;intervention *</label>
          <input
            type="text"
            value={client.adresse}
            onChange={e => handleChange('adresse', e.target.value)}
            className="input-jarvis"
            placeholder="Ex: 45 Avenue des Champs"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-jarvis">Code Postal *</label>
            <input
              type="text"
              value={client.code_postal}
              onChange={e => handleChange('code_postal', e.target.value)}
              className="input-jarvis"
              placeholder="75008"
              required
            />
          </div>
          <div>
            <label className="label-jarvis">Ville *</label>
            <input
              type="text"
              value={client.ville}
              onChange={e => handleChange('ville', e.target.value)}
              className="input-jarvis"
              placeholder="Paris"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-jarvis">Téléphone</label>
            <input
              type="tel"
              value={client.telephone || ''}
              onChange={e => handleChange('telephone', e.target.value)}
              className="input-jarvis"
              placeholder="06 12 34 56 78"
            />
          </div>
          <div>
            <label className="label-jarvis">Email *</label>
            <input
              type="email"
              value={client.email || ''}
              onChange={e => handleChange('email', e.target.value)}
              className="input-jarvis"
              placeholder="client@email.com"
              required
            />
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
