"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/layout/section-heading";

const GALLERY_IMAGES = [
    { src: "/images/categories/wedding-catering.jpg", alt: "Elegant wedding catering buffet with floral decorations" },
    { src: "/images/categories/corporate-catering.jpg", alt: "Corporate lunch buffet with assorted platters" },
    { src: "/images/categories/birthday-catering.avif", alt: "Birthday celebration table with cake and desserts" },
    { src: "/images/categories/anniversary-catering.jpg", alt: "Romantic anniversary dinner table setting at sunset" },
    { src: "/images/categories/engagement-catering.jpg", alt: "Engagement party catering with pastel decorations" },
    { src: "/images/categories/family-gathering.jpg", alt: "Family gathering feast served at a shared table" },
    { src: "/images/categories/outdoor-picnic-catering.jpg", alt: "Outdoor picnic catering in a green park" },
    { src: "/images/categories/cultural-festival-catering.jpg", alt: "Cultural festival food celebration" },
];

/**
 * Editorial catering gallery between "How CaterPro Works" and "Why Choose
 * CaterPro". Images stagger in once when the section enters the viewport;
 * with reduced-motion preference they appear without movement. Content is
 * fully readable without animation or hover.
 */
export function CateringGallery() {
    const reduceMotion = useReducedMotion();

    return (
        <section className="py-16 sm:py-24" aria-labelledby="catering-gallery">
            <Container className="flex flex-col gap-10">
                <SectionHeading
                    eyebrow="Our Gallery"
                    title="Moments Worth Celebrating"
                    description="Beautiful food, memorable celebrations, and exceptional catering for every occasion."
                />

                <div className="columns-2 gap-4 lg:columns-4">
                    {GALLERY_IMAGES.map((image, index) => (
                        <motion.figure
                            key={image.src}
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.55, delay: reduceMotion ? 0 : index * 0.08, ease: "easeOut" }}
                            className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl shadow-sm"
                        >
                            <Image
                                src={image.src}
                                alt={image.alt}
                                width={800}
                                height={600}
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        </motion.figure>
                    ))}
                </div>
            </Container>
        </section>
    );
}
