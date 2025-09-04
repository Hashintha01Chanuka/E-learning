import ReactPlayer from 'react-player';

const VideoPlayer = ({ videoUrl }) => {
  if (!videoUrl) {
    return <div>No video available</div>;
  }

  return (
    <ReactPlayer
      url={videoUrl}
      width="100%"
      height="100%"
      controls={true}
      playing={true}
      config={{
        file: {
          attributes: {
            controlsList: 'nodownload',
            playsInline: true,
          },
        },
      }}
      className="aspect-video"
    />
  );
};

export default VideoPlayer;
