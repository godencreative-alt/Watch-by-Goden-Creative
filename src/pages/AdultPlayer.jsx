import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import Loading from '../components/Loading';

const AdultPlayer = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const source = searchParams.get('source');
  const id = searchParams.get('id');
  const title = searchParams.get('title') || 'Adult Video';
  const [videoUrl, setVideoUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!source || !id) { setError('Missing source or id'); setLoading(false); return; }
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/adult/${source}/${encodeURIComponent(id)}`);
        const json = await res.json();
        if (json?.data?.videoUrl) setVideoUrl(json.data.videoUrl);
        else setError('Video not available');
      } catch { setError('Failed to load video'); }
      finally { setLoading(false); }
    };
    fetchDetail();
  }, [source, id]);

  if (loading) return <Loading />;

  if (error || !videoUrl) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-14 h-14 text-sakura mx-auto mb-4" />
          <h1 className="font-display text-2xl text-snow">{error || 'Video not available'}</h1>
          <Button onClick={() => navigate(-1)} className="mt-5">
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-ink/20">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="flex-1 text-sm font-semibold text-snow truncate">{title}</h1>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-md hover:bg-frost/10 text-snow transition"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
        {videoUrl.includes('.mp4') || videoUrl.includes('.m3u8') ? (
          <video
            key={videoUrl}
            controls
            autoPlay
            className="absolute inset-0 w-full h-full"
            src={videoUrl}
          />
        ) : (
          <iframe
            src={videoUrl}
            title={title}
            className="absolute inset-0 w-full h-full"
            allowFullScreen
            allow="autoplay; fullscreen"
            frameBorder="0"
            scrolling="no"
          />
        )}
      </div>
    </div>
  );
};

export default AdultPlayer;
