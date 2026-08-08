import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MODetail } from '../components/manufacturingOrders/MODetail';
import { ArrowLeft } from 'lucide-react';

export const ManufacturingOrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Manufacturing Orders Landing
      </button>

      <MODetail moId={id} />
    </div>
  );
};
