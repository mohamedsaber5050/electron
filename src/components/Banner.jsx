import { Link } from 'react-router-dom';
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Banner = ({ banner }) => {
    return (
        <div className="w-full my-4 rounded-lg overflow-hidden shadow relative font-cairo group">
            <Swiper
                modules={[Autoplay, Navigation]}
                spaceBetween={0}
                slidesPerView={1}
                autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                }}
                loop={true}
                navigation={{
                    nextEl: '.banner-next',
                    prevEl: '.banner-prev',
                }}
            >
                {banner?.images.map((bannerItem) => (
                    <SwiperSlide key={bannerItem.id}>
                        <div className="relative aspect-[16/9] w-full">
                            {/* Conditionally wrap with Link if bannerItem has a link */}
                            {bannerItem.caption ? (
                                <Link to={bannerItem.caption} className="w-full h-full block">
                                    <LazyLoadImage
                                        src={"https://graduation-project-saif.runasp.net/" + bannerItem.imageUrl}
                                        alt={"Banner Image " + bannerItem.caption}
                                        className="w-full h-full object-contain"
                                        loading="lazy"
                                    />
                                </Link>
                            ) : (
                                <div className="w-full h-full">
                                    <LazyLoadImage
                                        src={"https://graduation-project-saif.runasp.net/" + bannerItem.imageUrl}
                                        alt={"Banner Image " + bannerItem.caption}
                                        className="w-full h-full object-contain"
                                        loading="lazy"
                                    />
                                </div>
                            )}
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Navigation Buttons */}
            <div className="banner-prev absolute end-2 top-1/2 transform -translate-y-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 text-white p-2 rounded-full cursor-pointer">
                <FaChevronLeft className="text-lg" />
            </div>
            <div className="banner-next absolute start-2 top-1/2 transform -translate-y-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 text-white p-2 rounded-full cursor-pointer">
                <FaChevronRight className="text-lg" />
            </div>

            {/* Add mobile indicators as dots */}
            {/* <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 md:hidden z-10">
                {banner?.images.map((_, index) => (
                    <div
                        key={index}
                        className="w-2 h-2 rounded-full bg-gray-300 bg-opacity-50"
                    ></div>
                ))}
            </div> */}
        </div>
    );
};

export default Banner;