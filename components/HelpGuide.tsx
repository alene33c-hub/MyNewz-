import React from 'react';

export const HelpGuide: React.FC = () => {
  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-purple-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400 mb-6">
        Gen Z News Creation Guide
      </h2>

      <div className="flex-1 overflow-y-auto pr-2 text-gray-200 leading-relaxed">
        <p className="mb-4 text-lg italic">
          Yo, future news mogul! Ready to drop some truth bombs and go viral? My Newz is your sandbox.
          Here’s the lowdown on how to slay the news game, Gen Z style. Let's get it!
        </p>

        <h3 className="text-2xl font-semibold text-pink-300 mb-3 mt-6">1. Crafting Your Anchor: Vibe Check! 🧑‍🎤</h3>
        <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
          <li><strong>Name Game:</strong> Pick a name that pops. Think less formal, more iconic.</li>
          <li><strong>Voice It:</strong> Dive into our voice options. Find one that matches your anchor's personality – chill, hyped, or just straight facts.</li>
          <li><strong>Lookin' Fresh:</strong> Upload an avatar that screams 'main character energy'. Your anchor is a star, period.</li>
          <li><strong>Role Play:</strong> Anchor, weather wizard, or field fam? Assign a role to keep things organized.</li>
        </ul>

        <h3 className="text-2xl font-semibold text-pink-300 mb-3 mt-6">2. Segments: Spill the Tea! 📰</h3>
        <p className="mb-4">This is where the magic happens. Your segments are the heart of your broadcast.</p>
        <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
          <li><strong>Title Drop:</strong> Make it catchy, clickbait-worthy, but still true. Get that engagement!</li>
          <li><strong>Script Slay:</strong> Write your news script. Keep it concise, punchy, and to the point. Nobody's got time for long reads.</li>
          <li><strong>Comedic Spin Toggle:</strong> Feeling spicy? Flip the "Comedic Spin" switch! Our AI will inject Gen Z slang, light sarcasm, and trending phrases to make your script *chef's kiss*.</li>
          <li><strong>AI Analyze:</strong> Hit that "Analyze Script" button. Our AI will give you feedback on tone, readability, and how to make it even more fire for social media.</li>
          <li><strong>Media Moment:</strong> Upload images or short video thumbnails to keep things visually stimulating. It's all about the aesthetics!</li>
          <li><strong>Duplicate & Trim:</strong> Got a good segment? Duplicate it and tweak for a new angle! Need to cut the fluff? Trim it down. Efficiency is key!</li>
        </ul>

        <h3 className="text-2xl font-semibold text-pink-300 mb-3 mt-6">3. Lineup Editor: Build Your Epic Show! 🎬</h3>
        <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
          <li><strong>Drag & Drop:</strong> Arrange your segments in an order that keeps viewers hooked. Think about that flow!</li>
          <li><strong>Assign Anchors:</strong> Match your segments with the perfect anchor for that extra ✨.</li>
          <li><strong>Preview:</strong> Watch your masterpiece come to life before you share it with the world.</li>
        </ul>

        <h3 className="text-2xl font-semibold text-pink-300 mb-3 mt-6">4. AI Superpowers: We Got You! ✨</h3>
        <p className="mb-4">Behind the scenes, My Newz is juiced up with next-gen AI that makes everything smoother, faster, and more creative. You won't see it, but you'll *feel* it.</p>
        <ul className="list-disc list-inside space-y-2 mb-4 ml-4">
          <li><strong>Live Chat:</strong> Talk to our AI in real-time for instant convo vibes.</li>
          <li><strong>Image Generator:</strong> Dream up an image, describe it, and watch our AI create it. Aspect ratios? We got options.</li>
          <li><strong>Video Generator:</strong> Text to video or animate your pics? Our Veo AI handles it. Get ready for cinematic moments.</li>
          <li><strong>Image Editor:</strong> Snap a pic and tell our AI to add a filter, remove a photobomber, or turn it into a meme.</li>
          <li><strong>Image Analyzer:</strong> Upload any image, and our AI will break down what's happening, detect objects, and give you the full scoop.</li>
          <li><strong>Audio Transcriber:</strong> Record your thoughts, and our AI will turn your spoken words into text, fast.</li>
          <li><strong>Maps Search:</strong> Need to know the best boba spot nearby for your field report? Our AI taps into Google Maps data to get you the freshest info.</li>
        </ul>

        <h3 className="text-2xl font-semibold text-pink-300 mb-3 mt-6">5. Export & Share: Go Viral! 🚀</h3>
        <p className="mb-4">Once your news is snatched, packed, and ready to attack, export it and share it everywhere! Get those views and dominate the feeds.</p>

        <p className="mt-8 text-center text-gray-400">
          Remember: Stay creative, stay authentic, and make some noise. You're the news now! 🔥
        </p>
      </div>
    </div>
  );
};