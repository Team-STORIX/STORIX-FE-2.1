import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { C, Gray, Typography } from "../../../theme";
import { LibraryRatingBadge } from "./LibraryRatingBadge";
import type { LibraryUiWork } from "./types";
import { AdultThumbnail } from "../../../components/adult";
import { ReadingThreadBadge } from "../../reading-thread/ui/ReadingThreadBadge";

const leftGradient = require("../../../../assets/icons/library/leftGradient.svg");
const rightGradient = require("../../../../assets/icons/library/rightGradient.svg");

type Props = {
  data: LibraryUiWork[];
  bottomInset?: number;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onNeedMore?: () => void;
  onPressItem: (item: LibraryUiWork) => void;
};

type LayoutMap = Record<number, { x: number; width: number }>;

export function LibraryGalleryCarousel({
  data,
  bottomInset = 128,
  hasNextPage = false,
  isFetchingNextPage = false,
  onNeedMore,
  onPressItem,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const scrollRef = useRef<ScrollView | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(screenWidth);
  const layoutsRef = useRef<LayoutMap>({});

  useEffect(() => {
    if (activeIndex > Math.max(0, data.length - 1)) {
      setActiveIndex(Math.max(0, data.length - 1));
    }
  }, [activeIndex, data.length]);

  useEffect(() => {
    if (
      activeIndex >= Math.max(0, data.length - 3) &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      onNeedMore?.();
    }
  }, [activeIndex, data.length, hasNextPage, isFetchingNextPage, onNeedMore]);

  const sidePadding = useMemo(
    () => Math.max((viewportWidth - 150) / 2, 24),
    [viewportWidth],
  );

  const updateActiveFromOffset = (offsetX: number) => {
    const centerX = offsetX + viewportWidth / 2;
    let nearestIndex = activeIndex;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const [indexText, layout] of Object.entries(layoutsRef.current)) {
      const index = Number(indexText);
      const itemCenter = layout.x + layout.width / 2;
      const distance = Math.abs(itemCenter - centerX);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    }

    if (nearestIndex !== activeIndex) {
      setActiveIndex(nearestIndex);
    }
  };

  const centerItem = (index: number) => {
    const layout = layoutsRef.current[index];
    if (!layout || !scrollRef.current) return;

    const nextOffset = Math.max(
      0,
      layout.x + layout.width / 2 - viewportWidth / 2,
    );
    scrollRef.current.scrollTo({ x: nextOffset, animated: true });
  };

  const activeItem = data[activeIndex];

  return (
    <View style={[styles.root, { paddingBottom: bottomInset }]}>
      <ScrollView
        ref={scrollRef}
        style={styles.carouselScroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.carouselContent,
          { paddingHorizontal: sidePadding },
        ]}
        onLayout={(event) => setViewportWidth(event.nativeEvent.layout.width)}
        onScroll={(event) =>
          updateActiveFromOffset(event.nativeEvent.contentOffset.x)
        }
      >
        {data.map((item, index) => {
          const isActive = index === activeIndex;
          const isLeft = index < activeIndex;

          return (
            <Pressable
              key={item.id}
              onLayout={(event) => {
                layoutsRef.current[index] = {
                  x: event.nativeEvent.layout.x,
                  width: event.nativeEvent.layout.width,
                };
              }}
              style={({ pressed }) => [
                styles.book,
                isActive ? styles.activeBook : styles.inactiveBook,
                pressed && styles.bookPressed,
              ]}
              onPress={() => {
                if (isActive) {
                  onPressItem(item);
                  return;
                }

                setActiveIndex(index);
                requestAnimationFrame(() => centerItem(index));
              }}
              accessibilityRole="button"
              accessibilityLabel={item.title}
            >
              {isActive ? (
                <AdultThumbnail
                  isAdultOnly={item.isAdultOnly}
                  isBlinded={item.isBlinded}
                  style={styles.activeCover}
                >
                  {item.thumb ? (
                    <Image
                      source={{ uri: item.thumb }}
                      style={styles.activeCover}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={[styles.activeCover, styles.coverFallback]} />
                  )}
                </AdultThumbnail>
              ) : (
                <>
                  <View
                    style={[
                      styles.spine,
                      isLeft ? styles.spineLeft : styles.spineRight,
                    ]}
                  >
                    <Text style={styles.spineText} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.lastEpisode != null ? (
                      <View style={styles.spineEpisode}>
                        <Text style={styles.spineEpisodeText} numberOfLines={1}>
                          {`${item.lastEpisode}화`}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Image
                    source={isLeft ? leftGradient : rightGradient}
                    style={[
                      styles.fold,
                      isLeft ? styles.foldLeft : styles.foldRight,
                    ]}
                    contentFit="fill"
                  />
                </>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {activeItem ? (
        <View style={styles.activeInfo}>
          <View style={styles.activeTextGroup}>
            <Text style={styles.activeTitle} numberOfLines={2}>
              {activeItem.title}
            </Text>
            <Text style={styles.activeMeta} numberOfLines={1}>
              {activeItem.meta}
            </Text>
          </View>

          <View style={styles.activeBadges}>
            {activeItem.hasRating === false ? null : (
              <LibraryRatingBadge value={activeItem.rating} variant="chip" />
            )}
            {activeItem.hasRating !== false &&
            (activeItem.memoCount != null || activeItem.isThreadLocked) ? (
              <Text style={styles.badgeDot}>·</Text>
            ) : null}
            <ReadingThreadBadge
              memoCount={activeItem.memoCount}
              isLocked={activeItem.isThreadLocked}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
  },
  carouselScroll: {
    height: 300,
    flexGrow: 0,
    flexShrink: 0,
  },
  carouselContent: {
    alignItems: "center",
    gap: 0,
    paddingTop: 100,
  },
  book: {
    height: 200,
  },
  activeBook: {
    width: 150,
    borderRadius: 4,
    overflow: "hidden",
  },
  inactiveBook: {
    width: 52,
    position: "relative",
  },
  spine: {
    position: "absolute",
    top: 0,
    width: 30,
    height: 200,
    backgroundColor: C.primary,
  },
  spineLeft: {
    left: 0,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  spineRight: {
    left: 22,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  fold: {
    position: "absolute",
    top: 0,
    width: 22,
    height: 200,
  },
  foldLeft: {
    left: 30,
  },
  foldRight: {
    left: 0,
  },
  activeCover: {
    width: 150,
    height: 200,
    borderRadius: 4,
  },
  coverFallback: {
    backgroundColor: C.primaryMid,
  },
  spineText: {
    position: "absolute",
    left: -72,
    top: 88,
    width: 176,
    ...Typography.caption1Medium,
    color: C.card,
    transform: [{ rotate: "90deg" }],
  },
  // "230화" pill at the bottom of a thread works' spine (plan 3-1).
  spineEpisode: {
    position: "absolute",
    left: 2,
    right: 2,
    bottom: 8,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    backgroundColor: C.card,
  },
  spineEpisodeText: {
    ...Typography.caption2Bold,
    color: C.primary,
    transform: [{ rotate: "90deg" }],
    width: 40,
    textAlign: "center",
  },
  activeBadges: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  badgeDot: {
    ...Typography.caption1Medium,
    color: Gray[400],
  },
  activeInfo: {
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 28,
    gap: 12,
  },
  activeTextGroup: {
    alignItems: "center",
    alignSelf: "stretch",
    gap: 8,
  },
  activeTitle: {
    ...Typography.heading3,
    color: C.text,
    textAlign: "center",
    alignSelf: "stretch",
  },
  activeMeta: {
    ...Typography.body1Medium,
    color: Gray[400],
    textAlign: "center",
    alignSelf: "stretch",
  },
  bookPressed: {
    opacity: 0.88,
  },
});
