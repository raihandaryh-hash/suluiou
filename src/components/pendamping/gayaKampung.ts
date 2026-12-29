import { cn } from "@/lib/utils";
export const tinta = "border-[2.5px] border-[#22304a] text-[#22304a]", tegas = "font-tegas font-extrabold [font-stretch:86%]";
export const utama = cn(tinta, tegas, "min-h-12 rounded-full bg-[#ffc22e] px-6 text-lg leading-tight transition-transform active:scale-95 hover:bg-[#ffd15c] motion-reduce:transition-none");
export const kecil = cn(tinta, "min-h-11 rounded-full bg-white px-4 text-base font-semibold hover:bg-[#fff3cf]");
