import { ArrowBackIosRounded, ArrowForwardIosRounded, CircleRounded } from "@mui/icons-material";
import { Box, IconButton, styled } from "@mui/material";
import { Carousel, CarouselProps } from "antd";
import { CarouselRef } from "antd/lib/carousel";
import { FC, useRef, Children, useState, useEffect } from 'react'

interface LoginPageCarouselProps extends CarouselProps {
    showDots?: boolean;
    showArrows?: boolean;
    pd?: string;
}

const LoginPageCarousel: FC<LoginPageCarouselProps> = (props) => {
    const { slidesToShow = 1, initialSlide, children, showDots = false, showArrows = false, infinite = true, pd = "0px" } = props;
    const carouselRef = useRef<CarouselRef>(null);
    const count = children ? Children.count(children) : 0;
    const [index, setIndex] = useState<number>(initialSlide || 0);
    const [currentSlide, setCurrentSlide] = useState<number>(0);

    const goTo = (i: number) => {
        carouselRef.current && carouselRef.current.goTo(i * slidesToShow);
        setIndex(i);
    }

    const prev = () => {
        carouselRef.current && carouselRef.current.prev();
    }

    const next = () => {
        carouselRef.current && carouselRef.current.next();
    }

    useEffect(() => {
        setIndex(0);
    }, [children])

    return (
        <>
            <Box position="relative" height="100%">
                {showArrows &&
                    <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, margin: "auto 0", height: "fit-content" }}>
                        <IconButton color="primary" size="small" onClick={prev} disabled={(count <= slidesToShow) || (!infinite && currentSlide === 0)}>
                            <ArrowBackIosRounded />
                        </IconButton>
                    </Box>
                }
                <Box px={showArrows ? 5 : 0}>
                    <Carousel
                        {...props}
                        ref={carouselRef}
                        slidesToShow={slidesToShow}
                        dots={false}
                        arrows
                        infinite={infinite}
                        afterChange={current => {
                            const slideNum = Math.ceil(current / slidesToShow);
                            setIndex(slideNum);
                            setCurrentSlide(slideNum);
                        }}
                    >
                        {Children.toArray(children).map((child, i) => (
                            <CarouselItem key={`carousel-child-${i}`} pd={pd} >
                                {child}
                            </CarouselItem>
                        ))}

                        {count < slidesToShow &&
                            Array.from(Array(slidesToShow - count)).map((v, i) => (
                                <Box key={`temp-${i}`} visibility="hidden"></Box>
                            ))
                        }
                    </Carousel>
                    {showDots &&
                        <Box p={2} display="flex" gap={1} justifyContent="center" position="absolute" sx={{ bottom: '5%', left: '50%', opacity: '0.9' }}>
                            {Array.from(Array(Math.ceil(count / slidesToShow))).map((v, i) => (
                                <CircleRounded
                                    key={`circle-${v}-${i}`}
                                    sx={{ fontSize: "16px", color: i === index ? "primary.main" : "grey.400", cursor: "pointer" }}
                                    onClick={() => { goTo(i) }}
                                />
                            ))}
                        </Box>
                    }
                </Box>
                {showArrows &&
                    <Box sx={{ position: "absolute", right: 0, top: 0, bottom: 0, margin: "auto 0", height: "fit-content" }}>
                        <IconButton color="primary" size="small" onClick={next} disabled={(count <= slidesToShow) || (!infinite && (currentSlide + slidesToShow >= count))}>
                            <ArrowForwardIosRounded />
                        </IconButton>
                    </Box>
                }
            </Box>

        </>
    )
}

const CarouselItem = styled(Box)<{ pd: string }>(({ pd }) => ({
    padding: pd,
    display: "flex !important",
    justifyContent: "center",
}))


export default LoginPageCarousel;