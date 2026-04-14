export interface Mapper<Domain, Persistence, DTO> {
  toPersistence(domain: Domain): Persistence;
  toDTO(domain: Domain): DTO;
}