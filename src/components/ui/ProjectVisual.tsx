import type { Project } from '../../content/schema';
import { defaultPresetForProject, parsePresetSrc } from './coverPresets';
import { PresetCoverArt } from './ProjectCoverPresets';

/**
 * Renders a project's uploaded image or selected preset cover art,
 * falling back to a clean layout-matched preset visual (no chaotic bouncing).
 */
export function ProjectVisual({
  project,
  compactMobile = false,
}: {
  project: Project;
  compactMobile?: boolean;
}) {
  const rawSrc = project.media[0]?.src?.trim();
  const presetId = parsePresetSrc(rawSrc);

  if (presetId) {
    return <PresetCoverArt preset={presetId} project={project} compactMobile={compactMobile} />;
  }

  if (rawSrc) {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-[#050608] bg-[#0B0E14] shadow-[4px_4px_0_#050608]">
        <img
          src={rawSrc}
          alt={project.media[0]?.alt || `${project.title} preview`}
          loading="lazy"
          className={`${compactMobile ? 'h-28 sm:h-44' : 'h-44'} aspect-[16/9] w-full object-cover`}
        />
      </div>
    );
  }

  return (
    <PresetCoverArt
      preset={defaultPresetForProject(project)}
      project={project}
      compactMobile={compactMobile}
    />
  );
}
