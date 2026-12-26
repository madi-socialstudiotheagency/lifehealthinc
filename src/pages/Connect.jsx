import DesignatedBrokerScreen from '@/components/DesignatedBrokerScreen';
import { PAPER } from '@/lib/brand';

export default function ConnectPage() {
  return (
    <div className="min-h-[80vh] lg:px-6 lg:py-10" style={{ background: PAPER }}>
      <div className="mx-auto w-full max-w-5xl">
        <DesignatedBrokerScreen />
      </div>
    </div>
  );
}
