import {
  Atom,
  Award,
  Brain,
  Calculator,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  Microscope,
  Mountain,
  UsersRound,
  BookOpen,
  Compass,
  HeartHandshake,
} from "lucide-react";
import { MihwarGlassIcon } from "@/components/MihwarGlassIcon";

type Subject3DIconProps = {
  name: string;
  size?: number;
};

export function Subject3DIcon({ name, size = 38 }: Subject3DIconProps) {
  const normalized = name.trim();
  let icon = BookOpen;
  let tone: "teal" | "blue" | "green" | "gold" = "teal";

  if (["اللغة العربية", "Arabic"].includes(normalized)) { icon = BookOpen; tone = "gold"; }
  else if (["اللغة الإنجليزية", "English", "اللغات الأجنبية", "Foreign Languages"].includes(normalized)) { icon = Languages; tone = "blue"; }
  else if (["الرياضيات", "Mathematics"].includes(normalized)) { icon = Calculator; tone = "teal"; }
  else if (["الفيزياء", "Physics"].includes(normalized)) { icon = Atom; tone = "blue"; }
  else if (["الكيمياء", "Chemistry"].includes(normalized)) { icon = FlaskConical; tone = "green"; }
  else if (["الأحياء", "Biology"].includes(normalized)) { icon = Dna; tone = "green"; }
  else if (["الجغرافيا", "Geography"].includes(normalized)) { icon = Globe; tone = "blue"; }
  else if (["التاريخ", "History"].includes(normalized)) { icon = Landmark; tone = "gold"; }
  else if (["الدراسات الاجتماعية", "Social Studies"].includes(normalized)) { icon = UsersRound; tone = "teal"; }
  else if (["الفلسفة والمنطق", "Philosophy & Logic"].includes(normalized)) { icon = Brain; tone = "blue"; }
  else if (["علم النفس والاجتماع", "Psychology & Sociology"].includes(normalized)) { icon = HeartHandshake; tone = "green"; }
  else if (["الحاسب والذكاء الاصطناعي", "Computer Science & AI"].includes(normalized)) { icon = Cpu; tone = "teal"; }
  else if (["المهارات", "Skills"].includes(normalized)) { icon = Award; tone = "gold"; }
  else if (["الجيولوجيا", "Geology"].includes(normalized)) { icon = Mountain; tone = "green"; }
  else if (["العلوم", "General Science"].includes(normalized)) { icon = Microscope; tone = "teal"; }
  else if (["الاستكشاف", "Explore"].includes(normalized)) { icon = Compass; tone = "blue"; }

  return <MihwarGlassIcon icon={icon} size={size} tone={tone} />;
}
