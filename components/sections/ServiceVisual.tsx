import { ServiceSchematic } from "@/components/ui/Schematics";

/** A capability's schematic, framed as a stage panel. The live 3D field sits behind the page. */
export function ServiceVisual({ index, label }: { index: number; label: string }) {
  return (
    <div className="stage aspect-[4/3] w-full lg:aspect-[4/4.4]" data-tilt>
      <ServiceSchematic index={index} className="absolute inset-0 m-auto w-4/5" />
      <p className="label absolute bottom-5 left-5">{label}</p>
    </div>
  );
}
