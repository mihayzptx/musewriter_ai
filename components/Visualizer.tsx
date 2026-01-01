
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { StoryState } from '../types';

interface VisualizerProps {
  story: StoryState;
}

const Visualizer: React.FC<VisualizerProps> = ({ story }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || story.characters.length === 0) return;

    // Clear previous elements
    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll("*").remove();

    const width = containerRef.current.clientWidth;
    const height = 500;

    const svg = svgElement
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height]);

    // Graph Data
    const nodes = story.characters.map(c => ({ 
      id: c.name, 
      role: c.role,
      x: width / 2 + (Math.random() - 0.5) * 100,
      y: height / 2 + (Math.random() - 0.5) * 100
    }));
    
    // Fix: Ensure source and target actually exist in nodes
    const characterNames = new Set(story.characters.map(c => c.name));
    const links = (story.relationships || [])
      .filter(r => characterNames.has(r.source) && characterNames.has(r.target))
      .map(r => ({ 
        source: r.source, 
        target: r.target, 
        label: r.type 
      }));

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(160))
      .force("charge", d3.forceManyBody().strength(-500))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(70));

    // Link labels
    const linkGroup = svg.append("g");
    
    const linkLines = linkGroup
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 2);

    const linkText = linkGroup
      .selectAll("text")
      .data(links)
      .join("text")
      .text((d: any) => d.label)
      .attr("font-size", "10px")
      .attr("fill", "#64748b")
      .attr("text-anchor", "middle")
      .attr("dy", -5)
      .attr("pointer-events", "none");

    // Nodes
    const nodeGroup = svg.append("g");

    const node = nodeGroup
      .selectAll("g")
      .data(nodes)
      .join("g")
      .style("cursor", "grab")
      .call(d3.drag<any, any>()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
      );

    node.append("circle")
      .attr("r", 28)
      .attr("fill", "#4f46e5")
      .attr("stroke", "#fff")
      .attr("stroke-width", 3)
      .attr("class", "shadow-sm hover:fill-indigo-500 transition-colors");

    node.append("text")
      .text((d: any) => d.id)
      .attr("text-anchor", "middle")
      .attr("dy", 42)
      .attr("font-size", "12px")
      .attr("font-weight", "700")
      .attr("fill", "#0f172a");

    node.append("text")
      .text((d: any) => d.role)
      .attr("text-anchor", "middle")
      .attr("dy", 54)
      .attr("font-size", "10px")
      .attr("fill", "#64748b");

    simulation.on("tick", () => {
      linkLines
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      linkText
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [story.characters, story.relationships]);

  return (
    <div ref={containerRef} className="space-y-12 pb-24">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-900">Cast Connections</h3>
            <p className="text-slate-500 text-sm">Interactive visualization of character dynamics and narrative roles.</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-2xl border border-slate-100 relative group">
          <svg ref={svgRef} className="w-full h-[500px]"></svg>
          {story.characters.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 italic font-medium">
              Populate characters via AI Analysis to see relationships.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="mb-10">
          <h3 className="text-2xl font-black text-slate-900">Narrative Beats</h3>
          <p className="text-slate-500 text-sm">The rising and falling action of your journey mapped over time.</p>
        </div>
        
        <div className="relative pl-12 border-l-2 border-indigo-100 space-y-10">
          {story.plotPoints.sort((a,b) => a.order - b.order).map((point, idx) => (
            <div key={point.id} className="relative group">
              <div className="absolute -left-[58px] top-1 w-10 h-10 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center shadow-sm group-hover:border-indigo-600 group-hover:bg-indigo-50 transition-all z-10 font-black text-indigo-600 text-xs">
                {idx + 1}
              </div>
              
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all border-l-4 border-l-indigo-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-black uppercase tracking-widest">
                    {point.type}
                  </span>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">{point.title}</h4>
                <p className="text-slate-600 text-sm leading-relaxed">{point.description}</p>
              </div>
            </div>
          ))}
          
          {story.plotPoints.length === 0 && (
            <div className="py-16 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400 italic">No plot points mapped yet. Start writing and run Analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
