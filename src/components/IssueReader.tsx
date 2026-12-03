import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '../lib/feed';
import { markRead } from '../lib/progress';
import { labelSpacing, DOWNLOAD_URL, fonts, useConceptColour, usePalette, useTopicColour } from '../lib/theme';
import { usePinchTextSize, useScaled } from '../lib/textSize';
import type { Issue } from '../lib/types';
import { Label, Rule, TextButton, TopicChip } from './bits';
import { LookingGlassPanel } from './LookingGlassPanel';
import { MarginNote } from './MarginNote';
import { JarButton } from './Jars';
import { Ornament } from './Ornament';
import { Plate } from './Plate';
import { RabbitHoleButton } from './RabbitHoleButton';
import { RecallCard } from './RecallCard';
import { SeenMarker } from './Screen';
import { SizeShifter, type Size } from './SizeShifter';
import { Telescope } from './Telescope';
import { shareText, TeaParty } from './TeaParty';

function shareIssue(issue: Issue): Promise<string | null> {
  const message = `${issue.title}\n\n${issue.takeaway}\n\nGet curiouser before breakfast: ${DOWNLOAD_URL}`;
  return shareText(issue.title, message);
}

/** The opening words in small capitals, as at the start of a chapter. */
function LeadParagraph({ text, colour }: { text: string; colour: string }) {
  const r = useScaled(reading);
  const words = text.split(' ');
  const lead = words.slice(0, 3).join(' ');
  const rest = words.slice(3).join(' ');
  return (
    <Text style={[r.para, { color: colour }]}>
      <Text style={r.lead}>{lead.toUpperCase()}</Text> {rest}
    </Text>
  );
}

export function IssueReader({ issue, kicker }: { issue: Issue; kicker: string }) {
  const p = usePalette();
  const topicColour = useTopicColour(issue.topic);
  const conceptColour = useConceptColour(issue.topic);
  const [size, setSize] = useState<Size>('story');
  const [showSources, setShowSources] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const g = issue.guide;
  const r = useScaled(reading);
  const pinch = usePinchTextSize();

  const share = async () => setShareNote(await shareIssue(issue));
  const goDeeper = () => router.push(`/rabbit-hole/${issue.id}`);

  return (
    <View {...pinch}>
      <View style={styles.metaRow}>
        <TopicChip topic={issue.topic} />
        <Text style={[styles.meta, { color: p.muted }]}>No. {issue.id}</Text>
      </View>

      <Text style={[styles.kicker, { color: p.muted }]}>
        {issue.id === 0 ? kicker : `${kicker} · ${formatDate(issue.date)}`}
      </Text>
      <Text style={[styles.title, { color: p.ink }]}>{issue.title}</Text>
      <Text style={[styles.concept, { color: conceptColour }]}>{issue.concept}</Text>

      <View style={{ height: 22 }} />
      <MarginNote note={g?.sizes} />
      <SizeShifter
        size={size}
        minutes={issue.readingMinutes}
        onDrink={() => {
          setSize('idea');
          markRead();
        }}
        onEat={() => (size === 'idea' ? setSize('story') : goDeeper())}
      />
      <Telescope />

      {size === 'idea' ? (
        <View style={[styles.idea, { borderColor: topicColour, backgroundColor: p.surface }]}>
          <Plate name="drink-me" width={96} style={styles.ideaPlate} />
          <Label colour={topicColour}>The idea, in a sip</Label>
          <Text style={[r.ideaText, { color: p.ink }]}>{issue.takeaway}</Text>
          <Text style={[styles.ideaNote, { color: p.muted }]}>
            Shrunk to ten inches high. Eat Me to grow back to the full story.
          </Text>
          <View style={styles.actions}>
            <JarButton issue={issue} />
            <TextButton title="Share this idea" onPress={share} />
          </View>
          {shareNote ? <Text style={[styles.note, { color: p.muted }]}>{shareNote}</Text> : null}
        </View>
      ) : (
        <>
          <MarginNote note={g?.recall} />
          {issue.recall ? <RecallCard recall={issue.recall} /> : null}

          {issue.story.map((para, i) =>
            i === 0 ? (
              <LeadParagraph key={i} text={para} colour={p.ink} />
            ) : (
              <Text key={i} style={[r.para, { color: p.ink }]}>
                {para}
              </Text>
            ),
          )}

          {/* Reaching the end of the story counts the day for the streak. */}
          <SeenMarker onSeen={markRead} />
          <Ornament />

          <MarginNote note={g?.takeaway} />
          <View
            style={[styles.takeaway, { borderLeftColor: topicColour, backgroundColor: p.surface }]}
          >
            <Label colour={topicColour}>The idea</Label>
            <Text style={[r.takeawayText, { color: p.ink }]}>{issue.takeaway}</Text>
          </View>

          <MarginNote note={g?.lookingGlass} />
          {issue.lookingGlass ? <LookingGlassPanel glass={issue.lookingGlass} /> : null}

          {/* After the other side, so the reader has something to argue about. */}
          <TeaParty issue={issue} />

          <MarginNote note={g?.rabbitHole} />
          <RabbitHoleButton issue={issue} />

          <View style={styles.actions}>
            <JarButton issue={issue} />
            <TextButton title="Share this story" onPress={share} />
          </View>
          <TextButton
            title={showSources ? 'Hide sources' : `Sources (${issue.sources.length})`}
            colour={p.muted}
            onPress={() => setShowSources((s) => !s)}
          />
          {shareNote ? <Text style={[styles.note, { color: p.muted }]}>{shareNote}</Text> : null}
          {g?.sources ? <View style={{ height: 10 }} /> : null}
          <MarginNote note={g?.sources} />

          {showSources ? (
            <View style={styles.sources}>
              {issue.sources.map((s, i) => (
                <Pressable
                  key={i}
                  disabled={!s.url}
                  onPress={() => s.url && Linking.openURL(s.url)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                >
                  <Text style={[styles.source, { color: s.url ? p.accent : p.muted }]}>
                    {s.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}

      <Rule />
      <MarginNote note={g?.shelves} />
      <TextButton title="To the Shelves: every past story →" onPress={() => router.push('/archive')} />
    </View>
  );
}

/** The text the Telescope grows (lib/textSize.ts). */
const reading = StyleSheet.create({
  para: { fontFamily: fonts.body, fontSize: 17, lineHeight: 28, marginBottom: 16 },
  lead: { fontFamily: fonts.label, fontSize: 14, letterSpacing: labelSpacing },
  takeawayText: { fontFamily: fonts.bodyItalic, fontSize: 17, lineHeight: 27 },
  ideaText: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 31 },
});

const styles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  meta: { fontFamily: fonts.body, fontSize: 13 },
  kicker: { fontFamily: fonts.label, fontSize: 13, marginBottom: 6 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  concept: { fontFamily: fonts.displayItalic, fontSize: 18, marginTop: 6 },
  takeaway: {
    borderLeftWidth: 3,
    borderRadius: 6,
    padding: 16,
    marginBottom: 24,
    gap: 8,
  },
  idea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 22,
    gap: 12,
  },
  ideaPlate: { alignSelf: 'center', marginBottom: 4 },
  ideaNote: { fontFamily: fonts.body, fontSize: 13 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  note: { fontFamily: fonts.body, fontSize: 13, marginTop: 4 },
  sources: { gap: 10, marginTop: 12 },
  source: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
