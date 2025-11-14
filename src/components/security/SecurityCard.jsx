
export default function SecurityCard({ icon: Icon, title, children }) {
  return (
    <div className="neumorphic-feature-card p-8 rounded-2xl">
      <div className="flex items-start gap-6">
        <div className="neumorphic-icon-container w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0">
          <Icon className="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">{title}</h3>
          <div className="text-gray-600 leading-relaxed space-y-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}