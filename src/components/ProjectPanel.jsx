import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  FolderGit2,
  Github,
  Info,
  Layers,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/projects';
import ProjectVisual from './ProjectVisual';

export default function ProjectPanel({ onClose }) {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article
        className="cyber-panel theme-lab"
        style={
          selectedProject
            ? {
                '--panel-accent': selectedProject.accent,
              }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="projects-panel-title"
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow">
              <Layers size={13} />
              <span>
                {selectedProject
                  ? `${selectedProject.code} // ${selectedProject.category}`
                  : 'LAB 02 // INNOVATION STUDIO & BUILDS'}
              </span>
            </div>
            <h2 id="projects-panel-title" className="panel-title">
              {selectedProject ? selectedProject.name : 'PROJECTS SHOWCASE'}
            </h2>
            <p className="panel-subtitle">
              {selectedProject
                ? selectedProject.title
                : 'Full-stack web platforms and connected IoT engineering builds'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            {selectedProject && (
              <button
                type="button"
                className="panel-close-btn"
                onClick={() => setSelectedProject(null)}
              >
                <ArrowLeft size={15} />
                <span>ALL</span>
              </button>
            )}
            <button type="button" className="panel-close-btn" onClick={onClose}>
              <X size={15} />
              <span>CLOSE</span>
            </button>
          </div>
        </div>

        <div className="panel-body">
          {!selectedProject ? (
            <div className="project-grid">
              {PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="project-card"
                  style={{ '--card-accent': project.accent }}
                >
                  <div className="project-visual">
                    <ProjectVisual type={project.visualType} />
                  </div>
                  <div className="project-card-content">
                    <div className="project-card-meta">
                      <span>{project.code}</span>
                      <span>{project.category}</span>
                    </div>
                    <h3 className="project-card-title">{project.name}</h3>
                    <p className="project-card-desc">{project.shortDescription}</p>
                    <div className="chip-list">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span key={tech} className="cyber-chip">
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="cyber-chip is-purple">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>
                    <div className="project-card-actions">
                      <button
                        type="button"
                        className="project-detail-btn"
                        onClick={() => setSelectedProject(project)}
                      >
                        <Eye size={14} />
                        <span>VIEW DETAILS</span>
                      </button>
                      <button
                        type="button"
                        className="project-placeholder-btn"
                        disabled
                        title={project.githubNote}
                      >
                        <Github size={14} />
                        <span>SOON</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="project-detail-view">
              <div className="project-detail-hero">
                <div className="project-detail-visual">
                  <ProjectVisual type={selectedProject.visualType} />
                </div>

                <div className="cyber-card">
                  <div className="card-label" style={{ color: selectedProject.accent }}>
                    <FolderGit2 size={14} />
                    <span>Project Overview</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: '1.08rem', color: '#fff' }}>
                    {selectedProject.title}
                  </h3>
                  <p className="card-text">{selectedProject.description}</p>

                  <div className="card-label" style={{ marginTop: 6, color: selectedProject.accent }}>
                    <span>Technology Stack</span>
                  </div>
                  <div className="chip-list">
                    {selectedProject.technologies.map((tech) => (
                      <span key={tech} className="cyber-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="cyber-card">
                <div className="card-label" style={{ color: selectedProject.accent }}>
                  <span>Key Features & Engineering Highlights</span>
                </div>
                <ul className="feature-list">
                  {selectedProject.highlights.map((item) => (
                    <li key={item}>
                      <span
                        className="feature-bullet"
                        style={{
                          background: selectedProject.accent,
                          boxShadow: `0 0 8px ${selectedProject.accent}`,
                        }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="honesty-note">
                <Info size={16} style={{ flexShrink: 0, color: '#38bdf8' }} />
                <span>
                  GitHub link placeholder: {selectedProject.githubNote} No repository URL has been fabricated.
                </span>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
