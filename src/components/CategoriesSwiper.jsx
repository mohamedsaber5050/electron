import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import { Link } from 'react-router-dom';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/autoplay';
import cateImage from './../assets/no-cat.png';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { Tooltip } from 'react-tooltip';

const CategoriesSwiper = ({ categories, link = 'category' }) => {
    // Arabic text based on link type
    const getTooltipText = (categoryName) => {
        if (link === 'category') {
            return `${categoryName}`;
        } else {
            return `${categoryName}`;
        }
    };

    return (
        <div className="categories-container py-8 relative" dir="rtl">
            <Swiper
                slidesPerView={4}
                spaceBetween={16}
                navigation={{
                    nextEl: '.custom-next',
                    prevEl: '.custom-prev',
                }}
                autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                }}
                loop={true}
                freeMode={true}
                speed={1000}
                breakpoints={{
                    467: { slidesPerView: 4 },
                    640: { slidesPerView: 4 },
                    768: { slidesPerView: 4 },
                    1024: { slidesPerView: 6 },
                    1280: { slidesPerView: 8 },
                }}
                modules={[Navigation, Autoplay]}
                dir="rtl"
                className="mySwiper"
            >
                {categories.map((category) => (
                    <SwiperSlide key={category.id} className="mb-6">
                        <Link
                            to={`/${link}/${category.id}`}
                            className="category-card block bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 hover:border-primary-100 aspect-square"
                            aria-label={`عرض ${category.name} ${link === 'category' ? 'الفئة' : 'الماركة'}`}
                            data-tooltip-id="category-tooltip"
                            data-tooltip-content={getTooltipText(category.name)}
                        >
                            <div className="flex flex-col items-center justify-center aspect-square">
                                <LazyLoadImage
                                    src={'https://graduation-project-saif.runasp.net/' + category.imageUrl}
                                    className=""
                                    alt={category.name}
                                    onError={(e) => {
                                        e.target.src = cateImage;
                                    }}
                                />
                            </div>
                            {/* Hidden text for screen readers */}
                            <span className="sr-only">
                                {category.name}
                            </span>
                        </Link>

                        <h3 className="text-sm sm:text-base md:text-lg mt-2 text-center font-semibold line-clamp-10">
                            {category.name}
                        </h3>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Global Tooltip Component with Arabic styling */}
            <Tooltip
                id="category-tooltip"
                className="!bg-gray-900 !text-white !text-sm !px-3 !py-2 !rounded-lg !shadow-lg !z-50 font-arabic"
                place="top"
                delayShow={300}
                offset={10}
                noArrow={false}
            />
        </div>
    );
};

export default CategoriesSwiper;