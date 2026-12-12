import Image from "next/image";

type ProjectCoverData = {
  title: string;
  screenshotUrl?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  tags: string[];
};

function getArtwork(project: ProjectCoverData) {
  const uploadedImage = project.imageUrl || project.screenshotUrl;
  if (uploadedImage) return uploadedImage;

  if (project.tags.some((tag) => ["ml", "nlp", "rag"].includes(tag.toLowerCase()))) {
    return "/work/language-retrieval.svg";
  }

  if (project.tags.some((tag) => ["python", "automation"].includes(tag.toLowerCase()))) {
    return "/work/job-discovery.svg";
  }

  return "/work/marketplace.svg";
}

export function ProjectCover({ project }: { project: ProjectCoverData }) {
  const uploadedImage = Boolean(project.imageUrl || project.screenshotUrl);

  return (
    <div className="project-cover">
      <Image
        src={getArtwork(project)}
        alt={project.imageAlt || (
          uploadedImage
            ? `Project image for ${project.title}`
            : `${project.title} — illustrative concept artwork`
        )}
        fill
        sizes="(max-width: 720px) 100vw, (max-width: 1000px) 50vw, 460px"
        unoptimized
      />
      {!uploadedImage && (
        <span className="cover-index mono" aria-hidden="true">Illustrative concept</span>
      )}
    </div>
  );
}
