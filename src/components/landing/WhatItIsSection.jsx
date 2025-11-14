import { Camera, Map, Users } from 'lucide-react';

export default function WhatItIsSection() {
  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-8">
            What It Is
          </h2>
          
          <div className="max-w-4xl mx-auto text-center mb-12">
            <p className="text-xl text-gray-600 leading-relaxed">
              Time Bender Tours is an AI-enhanced mobile app that lets you point your camera 
              at places around you and instantly see stories, images, and "eras" tied to that spot—then 
              save, map, and tour them. Built for locals and visitors who want immersive, living history 
              and culture—without the textbook vibe.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Camera className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">AR Camera</h3>
              <p className="text-gray-600">Point and discover stories hidden in every corner of your city</p>
            </div>

            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Map className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Custom Tours</h3>
              <p className="text-gray-600">Create personalized journeys through time and space</p>
            </div>

            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Users className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Community</h3>
              <p className="text-gray-600">Share discoveries with fellow urban explorers</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}